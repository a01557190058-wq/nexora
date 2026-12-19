/**
 * Uploads all project files to GitHub via the Git Data API
 * (one commit, respecting .gitignore basics: node_modules/, dist/).
 * Git is not installed on this machine, so this avoids needing it.
 *
 * Usage: node scripts/upload-github.mjs [owner/repo] [branch]
 */
import { execFileSync } from "node:child_process"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"

const REPO = process.argv[2] ?? "a01557190058-wq/nexora"
const BRANCH = process.argv[3] ?? "main"
const root = process.cwd()
const EXCLUDE = new Set(["node_modules", "dist", ".git"])

const token = execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim()
if (!token) {
  console.error("No GitHub token — run `gh auth login` first.")
  process.exit(1)
}

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "Content-Type": "application/json",
  "X-GitHub-Api-Version": "2022-11-28",
}

async function api(path, init) {
  const res = await fetch(`https://api.github.com/${path}`, { ...init, headers })
  const text = await res.text()
  const data = text ? JSON.parse(text) : {}
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${path} → ${res.status}: ${text.slice(0, 300)}`)
  return data
}

function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE.has(entry.name)) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

const files = walk(root)
console.log(`Found ${files.length} files`)

// An empty repo has no HEAD yet — git-data endpoints reject blobs/trees.
// Seed it with one initial commit via the Contents API, then replace
// the branch head with our full tree below.
try {
  const head = await api(`repos/${REPO}/git/ref/heads/${BRANCH}`)
  if (!head.object?.sha) throw new Error("empty")
} catch {
  console.log("Repo is empty — seeding initial commit…")
  await api(`repos/${REPO}/contents/README.md`, {
    method: "PUT",
    body: JSON.stringify({
      message: "Initial commit",
      content: Buffer.from("# NEXORA\n\nEgyptian e-commerce storefront (React + TypeScript + Tailwind + Supabase).\n").toString("base64"),
    }),
  })
}

const tree = []
for (const full of files) {
  const rel = relative(root, full).split(sep).join("/")
  const content = readFileSync(full)
  const { sha } = await api(`repos/${REPO}/git/blobs`, {
    method: "POST",
    body: JSON.stringify({ content: content.toString("base64"), encoding: "base64" }),
  })
  tree.push({ path: rel, mode: "100644", type: "blob", sha })
  console.log(`  blob ${rel}`)
}

const { sha: treeSha } = await api(`repos/${REPO}/git/trees`, {
  method: "POST",
  body: JSON.stringify({ tree }),
})

const { sha: commitSha } = await api(`repos/${REPO}/git/commits`, {
  method: "POST",
  body: JSON.stringify({
    message: "NEXORA storefront — React + TypeScript + Tailwind + Supabase (Arabic RTL, admin dashboard)",
    tree: treeSha,
  }),
})

await api(`repos/${REPO}/git/refs/heads/${BRANCH}`, {
  method: "PATCH",
  body: JSON.stringify({ sha: commitSha, force: true }),
})

console.log(`\nUploaded ${files.length} files → https://github.com/${REPO} (${BRANCH} @ ${commitSha.slice(0, 7)})`)
