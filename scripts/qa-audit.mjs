/**
 * QA audit: RLS coverage per table across all SQL files.
 * Usage: node scripts/qa-audit.mjs
 */
import { readFileSync } from "node:fs"

const files = [
  "supabase/schema.sql",
  "supabase/checkout_migration.sql",
  "supabase/admin_migration.sql",
]
const all = files.map((f) => readFileSync(f, "utf8")).join("\n")
const tables = [...new Set([...all.matchAll(/create table if not exists public\.(\w+)/gi)].map((m) => m[1]))]

let gaps = 0
for (const t of tables) {
  const rls = all.includes(`alter table public.${t} enable row level security`)
  const pols = [...all.matchAll(new RegExp(`create policy "([^"]+)" on public\\.${t}\\s+for (\\w+)`, "gi"))].map(
    (m) => `${m[1]}:${m[2]}`,
  )
  const storagePols = t === "products" ? (all.match(/on storage\.objects/g) ?? []).length : 0
  console.log(
    `${t.padEnd(20)} RLS:${rls ? "YES" : "NO   "} policies:${pols.length}${storagePols ? ` (+${storagePols} storage)` : ""}`,
  )
  for (const p of pols) console.log(`    - ${p}`)
  if (!rls || pols.length === 0) gaps++
}
console.log(gaps ? `\nGAPS: ${gaps} table(s) without RLS/policies` : "\nAll tables have RLS + policies.")
