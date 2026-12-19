import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import { cn } from "@/lib/utils"
import {
  deleteAdminProduct,
  fetchAdminCategories,
  fetchAdminProducts,
  saveAdminProduct,
  setProductActive,
  uploadProductImages,
} from "@/services/adminService"
import type { Category, Product, ProductColor, ProductSpec } from "@/types/product"
import { ActiveSwitch, AdminErrorState, AdminPageTitle, ConfirmDeleteButton, TableSkeleton } from "./shared"

const inputCls = "mt-1.5 h-10 rounded-lg shadow-none"
const selectCls =
  "mt-1.5 h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function slugify(input: string): string {
  const slug = input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
  return slug || `product-${Date.now()}`
}

/* --------------------------------------------------------------- CSV helpers */

function parseCSV(text: string): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else inQuotes = false
      } else field += ch
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ",") {
      row.push(field)
      field = ""
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++
      row.push(field)
      field = ""
      if (row.some((c) => c.trim() !== "")) rows.push(row)
      row = []
    } else field += ch
  }
  if (field || row.length) {
    row.push(field)
    if (row.some((c) => c.trim() !== "")) rows.push(row)
  }
  if (!rows.length) return []
  const headers = rows[0].map((h) => h.trim().toLowerCase())
  return rows.slice(1).map((r) => {
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => {
      obj[h] = (r[i] ?? "").trim()
    })
    return obj
  })
}

const CSV_TEMPLATE = [
  "slug,name_ar,name_en,description_ar,description_en,brand,category_slug,price,compare_at_price,stock,image_url",
  "sample-product,منتج تجريبي,Sample Product,وصف قصير بالعربية,Short English description,Brand,electronics,999,1299,10,https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
].join("\n")

/* ------------------------------------------------------------ Products list */

export function ProductsAdminPage() {
  const { dict, locale, egp } = useLanguage()
  const { refetch } = useCatalog()
  const t = dict.admin.products

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([])
  const [csvName, setCsvName] = useState("")
  const [importing, setImporting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const [p, c] = await Promise.all([fetchAdminProducts(), fetchAdminCategories()])
      setProducts(p)
      setCategories(c)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.ar.includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        (p.brand ?? "").toLowerCase().includes(q),
    )
  }, [products, search])

  const categoryName = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name[locale] ?? slug

  const onToggleActive = async (p: Product, next: boolean) => {
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, isActive: next } : x)),
    )
    try {
      await setProductActive(p.id, next)
      refetch()
    } catch {
      toast.error(dict.admin.loadError)
      setProducts((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, isActive: !next } : x)),
      )
    }
  }

  const onDelete = async (p: Product) => {
    try {
      await deleteAdminProduct(p.id)
      setProducts((prev) => prev.filter((x) => x.id !== p.id))
      refetch()
      toast.success(dict.admin.deleted)
    } catch {
      toast.error(dict.admin.loadError)
    }
  }

  const onCsvFile = async (file: File | undefined) => {
    if (!file) return
    const text = await file.text()
    const rows = parseCSV(text.replace(/^﻿/, ""))
    setCsvRows(rows)
    setCsvName(file.name)
  }

  const importCsv = async () => {
    if (!csvRows.length) return
    setImporting(true)
    let imported = 0
    let failed = 0
    for (const r of csvRows) {
      const nameAr = r.name_ar ?? ""
      const nameEn = r.name_en ?? ""
      const price = Number(r.price)
      if ((!nameAr && !nameEn) || !price) {
        failed++
        continue
      }
      const slug = r.slug?.trim() ? slugify(r.slug) : slugify(nameEn || nameAr)
      const categorySlug =
        r.category_slug && categories.some((c) => c.slug === r.category_slug)
          ? r.category_slug
          : (categories[0]?.slug ?? "")
      try {
        await saveAdminProduct({
          id: `import-${slug}`,
          slug,
          name: { ar: nameAr || nameEn, en: nameEn || nameAr },
          description: {
            ar: r.description_ar ?? "",
            en: r.description_en ?? "",
          },
          brand: r.brand || undefined,
          category: categorySlug,
          price,
          compareAtPrice: r.compare_at_price ? Number(r.compare_at_price) : null,
          image: r.image_url ?? "",
          images: r.image_url ? [r.image_url] : [],
          rating: 0,
          reviewsCount: 0,
          sales: 0,
          stock: Number(r.stock ?? 0) || 0,
          specs: [],
          isActive: true,
          createdAt: new Date().toISOString(),
        })
        imported++
      } catch {
        failed++
      }
    }
    setImporting(false)
    setCsvRows([])
    if (fileRef.current) fileRef.current.value = ""
    await load()
    refetch()
    toast.success(
      `${t.csvImported}: ${imported}${failed ? ` (${failed} failed)` : ""}`,
    )
  }

  const downloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "nexora-products-template.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <>
        <AdminPageTitle title={t.title} />
        <TableSkeleton rows={6} />
      </>
    )
  }
  if (error) {
    return (
      <>
        <AdminPageTitle title={t.title} />
        <AdminErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      </>
    )
  }

  return (
    <>
      <AdminPageTitle title={t.title}>
        <Button asChild className="rounded-xl">
          <Link to="/admin/products/new">
            <Plus aria-hidden />
            {t.addProduct}
          </Link>
        </Button>
      </AdminPageTitle>

      <div className="relative mb-4 max-w-md">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="h-10 rounded-lg ps-10 shadow-none"
          aria-label={t.searchPlaceholder}
        />
      </div>

      {/* CSV import */}
      <section className="mb-4 rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <Upload className="size-4.5 text-primary" aria-hidden />
          {t.csvImport}
        </h2>
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground" dir="ltr">
          {t.csvHint}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            aria-label={t.csvChoose}
            onChange={(e) => void onCsvFile(e.target.files?.[0])}
          />
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            {t.csvChoose}
          </Button>
          <Button variant="ghost" size="sm" onClick={downloadTemplate}>
            <Download aria-hidden />
            {t.csvTemplate}
          </Button>
          {csvName && (
            <span className="text-xs font-bold text-muted-foreground">
              {csvName} · <span className="font-num">{csvRows.length}</span>
            </span>
          )}
          {csvRows.length > 0 && (
            <Button size="sm" onClick={() => void importCsv()} disabled={importing}>
              {importing ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {t.csvImportBtn}
            </Button>
          )}
        </div>
      </section>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm font-bold text-muted-foreground">
          {t.noProducts}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <th className="p-3 text-start font-extrabold">{t.title}</th>
                <th className="p-3 text-start font-extrabold">{t.category}</th>
                <th className="p-3 text-start font-extrabold">{t.price}</th>
                <th className="p-3 text-start font-extrabold">{t.stock}</th>
                <th className="p-3 text-start font-extrabold">{t.active}</th>
                <th className="p-3 text-start font-extrabold">{dict.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-muted/50">
                  <td className="p-3">
                    <span className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name[locale]}
                        className="size-11 shrink-0 rounded-lg object-cover"
                        loading="lazy"
                      />
                      <span className="min-w-0">
                        <span className="line-clamp-1 block font-bold">{p.name[locale]}</span>
                        <span className="block text-xs text-muted-foreground">
                          {p.brand ? `${p.brand} · ` : ""}
                          <span className="font-num">{p.slug}</span>
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="p-3 font-semibold text-muted-foreground">
                    {categoryName(p.category)}
                  </td>
                  <td className="font-num p-3 font-extrabold">{egp(p.price)}</td>
                  <td className="p-3">
                    <span
                      className={cn(
                        "font-num font-extrabold",
                        p.stock <= 5 && "text-destructive",
                      )}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-3">
                    <ActiveSwitch
                      checked={p.isActive !== false}
                      label={t.active}
                      onChange={(next) => void onToggleActive(p, next)}
                    />
                  </td>
                  <td className="p-3">
                    <span className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/admin/products/${p.id}/edit`}>
                          <Pencil aria-hidden />
                          {dict.admin.edit}
                        </Link>
                      </Button>
                      <ConfirmDeleteButton
                        label={dict.admin.delete}
                        onConfirm={() => onDelete(p)}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------- Product form */

type ColorRow = { ar: string; en: string; value: string }
type SpecRow = { ar: string; en: string; valueAr: string; valueEn: string }

export function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { dict, locale } = useLanguage()
  const { refetch } = useCatalog()
  const navigate = useNavigate()
  const t = dict.admin.products
  const BackIcon = locale === "ar" ? ArrowRight : ArrowLeft

  const [categories, setCategories] = useState<Category[]>([])
  const [existing, setExisting] = useState<Product | null>(null)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [nameAr, setNameAr] = useState("")
  const [nameEn, setNameEn] = useState("")
  const [descAr, setDescAr] = useState("")
  const [descEn, setDescEn] = useState("")
  const [brand, setBrand] = useState("")
  const [category, setCategory] = useState("")
  const [slug, setSlug] = useState("")
  const [price, setPrice] = useState("")
  const [comparePrice, setComparePrice] = useState("")
  const [stock, setStock] = useState("0")
  const [sizesText, setSizesText] = useState("")
  const [colors, setColors] = useState<ColorRow[]>([])
  const [specs, setSpecs] = useState<SpecRow[]>([])
  const [images, setImages] = useState<string[]>([])
  const [imageUrl, setImageUrl] = useState("")
  const [isNew, setIsNew] = useState(false)
  const [isBestSeller, setIsBestSeller] = useState(false)
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const cats = await fetchAdminCategories()
        if (cancelled) return
        setCategories(cats)
        if (!category && cats[0]) setCategory(cats[0].slug)
        if (id) {
          const all = await fetchAdminProducts()
          const found = all.find((p) => p.id === id) ?? null
          if (cancelled) return
          if (!found) {
            setLoading(false)
            return
          }
          setExisting(found)
          setNameAr(found.name.ar)
          setNameEn(found.name.en)
          setDescAr(found.description.ar)
          setDescEn(found.description.en)
          setBrand(found.brand ?? "")
          setCategory(found.category)
          setSlug(found.slug)
          setPrice(String(found.price))
          setComparePrice(found.compareAtPrice ? String(found.compareAtPrice) : "")
          setStock(String(found.stock))
          setSizesText((found.sizes ?? []).join(", "))
          setColors(
            (found.colors ?? []).map((c) => ({
              ar: c.name.ar,
              en: c.name.en,
              value: c.value,
            })),
          )
          setSpecs(
            (found.specs ?? []).map((s) => ({
              ar: s.label.ar,
              en: s.label.en,
              valueAr: s.value.ar,
              valueEn: s.value.en,
            })),
          )
          setImages(found.images?.length ? found.images : [found.image])
          setIsNew(Boolean(found.isNew))
          setIsBestSeller(Boolean(found.isBestSeller))
          setIsActive(found.isActive !== false)
        }
      } catch {
        if (!cancelled) toast.error(dict.admin.loadError)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const onUpload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    try {
      const urls = await uploadProductImages([...files])
      setImages((prev) => [...prev, ...urls])
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setUploading(false)
    }
  }

  const onSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!nameAr.trim() || !nameEn.trim() || !Number(price)) {
      toast.error(dict.contact.required)
      return
    }
    const finalSlug = slug.trim() ? slugify(slug) : slugify(nameEn)
    const colorRows: ProductColor[] = colors
      .filter((c) => c.ar.trim() || c.en.trim())
      .map((c, i) => ({
        id: slugify(c.en || c.ar) || `color-${i}`,
        value: c.value || "#111827",
        name: { ar: c.ar || c.en, en: c.en || c.ar },
      }))
    const specRows: ProductSpec[] = specs
      .filter((s) => s.ar.trim() || s.en.trim())
      .map((s) => ({
        label: { ar: s.ar, en: s.en },
        value: { ar: s.valueAr, en: s.valueEn },
      }))
    const product: Product = {
      id: existing?.id ?? `new-${finalSlug}`,
      slug: finalSlug,
      name: { ar: nameAr, en: nameEn },
      description: { ar: descAr, en: descEn },
      brand: brand || undefined,
      category: category || categories[0]?.slug || "",
      price: Number(price),
      compareAtPrice: comparePrice ? Number(comparePrice) : null,
      image: images[0] ?? "",
      images,
      rating: existing?.rating ?? 0,
      reviewsCount: existing?.reviewsCount ?? 0,
      sales: existing?.sales ?? 0,
      stock: Number(stock) || 0,
      sizes: sizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      colors: colorRows.length ? colorRows : undefined,
      specs: specRows,
      isNew,
      isBestSeller,
      isActive,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    }

    setSaving(true)
    try {
      await saveAdminProduct(product)
      refetch()
      toast.success(dict.admin.saved)
      navigate("/admin/products")
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div aria-busy="true" className="flex flex-col gap-3">
        <Skeleton className="h-10 w-72 rounded-xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  const sectionTitle = "mb-3 text-sm font-extrabold uppercase tracking-wide text-muted-foreground"

  return (
    <>
      <Link
        to="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline"
      >
        <BackIcon className="size-4" aria-hidden />
        {t.title}
      </Link>
      <AdminPageTitle title={isEdit ? t.editProduct : t.addProduct} />

      <form onSubmit={onSave} noValidate className="flex max-w-4xl flex-col gap-4">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className={sectionTitle}>{isEdit ? t.editProduct : t.addProduct}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="pf-name-ar">{t.nameAr}</Label>
              <Input id="pf-name-ar" value={nameAr} onChange={(e) => setNameAr(e.target.value)} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="pf-name-en">{t.nameEn}</Label>
              <Input id="pf-name-en" dir="ltr" value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="pf-slug">{t.slug}</Label>
              <Input
                id="pf-slug"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder={slugify(nameEn) || "auto"}
                className={inputCls}
              />
            </div>
            <div>
              <Label htmlFor="pf-brand">{t.brand}</Label>
              <Input id="pf-brand" dir="ltr" value={brand} onChange={(e) => setBrand(e.target.value)} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="pf-category">{t.category}</Label>
              <select id="pf-category" value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name[locale]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label htmlFor="pf-price">{t.price}</Label>
                <Input id="pf-price" type="number" min="0" dir="ltr" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
              </div>
              <div>
                <Label htmlFor="pf-compare">{t.comparePrice}</Label>
                <Input id="pf-compare" type="number" min="0" dir="ltr" value={comparePrice} onChange={(e) => setComparePrice(e.target.value)} className={inputCls} />
              </div>
              <div>
                <Label htmlFor="pf-stock">{t.stock}</Label>
                <Input id="pf-stock" type="number" min="0" dir="ltr" value={stock} onChange={(e) => setStock(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div>
              <Label htmlFor="pf-desc-ar">{t.descAr}</Label>
              <Textarea id="pf-desc-ar" value={descAr} onChange={(e) => setDescAr(e.target.value)} rows={3} className="mt-1.5 rounded-lg shadow-none" />
            </div>
            <div>
              <Label htmlFor="pf-desc-en">{t.descEn}</Label>
              <Textarea id="pf-desc-en" dir="ltr" value={descEn} onChange={(e) => setDescEn(e.target.value)} rows={3} className="mt-1.5 rounded-lg text-start shadow-none" />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-5">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
              <Checkbox checked={isNew} onCheckedChange={(v) => setIsNew(v === true)} />
              {t.isNew}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
              <Checkbox checked={isBestSeller} onCheckedChange={(v) => setIsBestSeller(v === true)} />
              {t.isBestSeller}
            </label>
            <span className="flex items-center gap-2 text-sm font-bold">
              <ActiveSwitch checked={isActive} label={t.active} onChange={setIsActive} />
              {isActive ? t.active : t.inactive}
            </span>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className={sectionTitle}>{t.images}</h2>
          <div className="flex flex-wrap gap-3">
            {images.map((src, i) => (
              <span key={src + i} className="group relative size-24 overflow-hidden rounded-xl border border-border">
                <img src={src} alt="" className="size-full object-cover" />
                <button
                  type="button"
                  aria-label={dict.admin.delete}
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  className="absolute end-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => document.getElementById("pf-upload")?.click()}>
              {uploading ? <Loader2 className="animate-spin" aria-hidden /> : <ImagePlus aria-hidden />}
              {t.uploadImages}
            </Button>
            <input
              id="pf-upload"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => void onUpload(e.target.files)}
            />
            <Input
              dir="ltr"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder={t.imageUrlPlaceholder}
              className="h-9 max-w-xs flex-1 rounded-lg shadow-none"
              aria-label={t.imageUrlPlaceholder}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                if (imageUrl.trim()) {
                  setImages((p) => [...p, imageUrl.trim()])
                  setImageUrl("")
                }
              }}
            >
              {t.addImageUrl}
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className={sectionTitle}>{t.sizes}</h2>
          <Label htmlFor="pf-sizes">{t.sizesHint}</Label>
          <Input id="pf-sizes" dir="ltr" value={sizesText} onChange={(e) => setSizesText(e.target.value)} placeholder="40, 41, 42" className={inputCls} />
          <Separator className="my-5" />
          <h2 className={sectionTitle}>{t.colors}</h2>
          <div className="flex flex-col gap-2">
            {colors.map((c, i) => (
              <div key={i} className="flex flex-wrap items-end gap-2">
                <Input value={c.ar} onChange={(e) => setColors((prev) => prev.map((x, j) => (j === i ? { ...x, ar: e.target.value } : x)))} placeholder={t.colorAr} aria-label={t.colorAr} className="h-9 max-w-40 flex-1 rounded-lg shadow-none" />
                <Input dir="ltr" value={c.en} onChange={(e) => setColors((prev) => prev.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))} placeholder={t.colorEn} aria-label={t.colorEn} className="h-9 max-w-40 flex-1 rounded-lg shadow-none" />
                <input type="color" value={c.value} onChange={(e) => setColors((prev) => prev.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} aria-label={t.colors} className="h-9 w-12 cursor-pointer rounded-lg border border-border bg-background" />
                <Button type="button" variant="ghost" size="icon-sm" aria-label={dict.admin.delete} onClick={() => setColors((prev) => prev.filter((_, j) => j !== i))}>
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => setColors((p) => [...p, { ar: "", en: "", value: "#111827" }])}>
              <Plus aria-hidden />
              {t.addColor}
            </Button>
          </div>
          <Separator className="my-5" />
          <h2 className={sectionTitle}>{t.specs}</h2>
          <div className="flex flex-col gap-2">
            {specs.map((s, i) => (
              <div key={i} className="flex flex-wrap items-end gap-2">
                <Input value={s.ar} onChange={(e) => setSpecs((prev) => prev.map((x, j) => (j === i ? { ...x, ar: e.target.value } : x)))} placeholder={t.specLabelAr} aria-label={t.specLabelAr} className="h-9 max-w-36 flex-1 rounded-lg shadow-none" />
                <Input dir="ltr" value={s.en} onChange={(e) => setSpecs((prev) => prev.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))} placeholder={t.specLabelEn} aria-label={t.specLabelEn} className="h-9 max-w-36 flex-1 rounded-lg shadow-none" />
                <Input value={s.valueAr} onChange={(e) => setSpecs((prev) => prev.map((x, j) => (j === i ? { ...x, valueAr: e.target.value } : x)))} placeholder={t.specValueAr} aria-label={t.specValueAr} className="h-9 max-w-40 flex-1 rounded-lg shadow-none" />
                <Input dir="ltr" value={s.valueEn} onChange={(e) => setSpecs((prev) => prev.map((x, j) => (j === i ? { ...x, valueEn: e.target.value } : x)))} placeholder={t.specValueEn} aria-label={t.specValueEn} className="h-9 max-w-40 flex-1 rounded-lg shadow-none" />
                <Button type="button" variant="ghost" size="icon-sm" aria-label={dict.admin.delete} onClick={() => setSpecs((prev) => prev.filter((_, j) => j !== i))}>
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => setSpecs((p) => [...p, { ar: "", en: "", valueAr: "", valueEn: "" }])}>
              <Plus aria-hidden />
              {t.addSpec}
            </Button>
          </div>
        </section>

        <div className="flex gap-2">
          <Button type="submit" size="lg" className="rounded-xl" disabled={saving || uploading}>
            {saving ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {dict.admin.save}
          </Button>
          <Button type="button" variant="ghost" size="lg" className="rounded-xl" onClick={() => navigate("/admin/products")}>
            {dict.admin.cancel}
          </Button>
        </div>
      </form>
    </>
  )
}
