"use client"

import { createClient } from "@/lib/supabase/client"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Loader2, ArrowLeft, Save, Upload, Palette, Layout, Eye } from "lucide-react"

export const dynamic = "force-dynamic"

const BLOCKS = [
  { key: "profile", label: "Profile" },
  { key: "contact", label: "Contact buttons" },
  { key: "social", label: "Social links" },
  { key: "gallery", label: "Gallery" },
  { key: "about", label: "About" },
  { key: "location", label: "Location" },
]

export default function OrderEditPage() {
  const supabase = createClient()
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const [order, setOrder] = useState<any>(null)
  const [settings, setSettings] = useState<any>({})
  const [customDesign, setCustomDesign] = useState<any>({ enabled: false, css: "", html: "" })
  const [username, setUsername] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    loadOrder()
  }, [supabase, params.id])

  async function loadOrder() {
    const { data, error } = await supabase
      .from("orders")
      .select("*, clients(name)")
      .eq("id", params.id)
      .single()
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    setOrder(data)
    const settings = data.settings ?? {}
    setSettings(settings)
    setUsername(data.username ?? slugify(data.clients?.name || data.order_id))
    setCustomDesign(data.custom_design ?? { enabled: false, css: "", html: "" })
    setLoading(false)
  }

  function slugify(text: string) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40)
  }

  function toggleBlock(key: string) {
    setSettings((prev: any) => {
      const blocks = new Set(prev.blocks ?? [])
      if (blocks.has(key)) blocks.delete(key)
      else blocks.add(key)
      return { ...prev, blocks: Array.from(blocks) }
    })
  }

  async function publish() {
    if (!order) return
    setError("")
    setSaving(true)
    try {
      const finalUsername = username || slugify(order.clients?.name || order.order_id)
      const { data: existing } = await supabase
        .from("pages")
        .select("id")
        .eq("username", finalUsername)
        .single()
      if (existing && existing.id !== (order as any).pageId) {
        setError("Username already taken. Choose another.")
        setSaving(false)
        return
      }

      const { error: updErr } = await supabase
        .from("orders")
        .update({ settings, custom_design: customDesign, status: "Published" })
        .eq("id", params.id)
      if (updErr) throw updErr

      // Create or update page record
      const pagePayload = {
        order_id: order.id,
        username: finalUsername,
        live: true,
        scan_count: 0,
      }
      const { data: page } = await supabase
        .from("pages")
        .select("id")
        .eq("order_id", order.id)
        .single()

      if (page) {
        await supabase.from("pages").update(pagePayload).eq("id", page.id)
      } else {
        await supabase.from("pages").insert(pagePayload)
      }

      router.push(`/orders/${order.id}`)
    } catch (e: any) {
      setError(e.message || "Publish failed")
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }
  if (!order) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => router.push("/orders")} className="text-gray-500 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Editor</h1>
        </div>
        {error && <div className="mb-4 p-3 rounded bg-red-50 text-red-700 border border-red-100">{error}</div>}
        <p className="text-gray-500">Order not found.</p>
      </div>
    )
  }

  const design = order.design ?? {}
  const currentBlocks = settings.blocks ?? []
  const isDark = settings.theme === "dark"
  const host = (typeof window !== "undefined" ? window.location.origin : "").replace(
    /^https?:\/\//,
    ""
  )
  const previewBg = isDark ? "bg-gray-900" : "bg-white"
  const previewText = isDark ? "text-white" : "text-gray-900"

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => router.push(`/orders/${order.id}`)} className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Page editor — {order.order_id}</h1>
      </div>
      {error && <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Preview */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Preview</h2>
            <div className="flex gap-2">
              <button className="p-1.5 text-gray-400 hover:text-gray-600" title="Desktop">
                <Layout className="w-4 h-4" />
              </button>
              <button className="p-1.5 text-blue-600 bg-blue-50 rounded" title="Mobile">
                <Eye className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className={`h-[600px] w-full overflow-hidden rounded-lg border border-gray-200 ${previewBg} relative`}>
            <div className={`absolute inset-0 p-6 flex flex-col justify-between text-sm ${previewText}`}>
              <div>
                {design.photoUrl && (
                  <img src={design.photoUrl} alt="" className="w-16 h-16 rounded-full mb-3 object-cover" />
                )}
                <div className="font-bold text-lg">{design.name || "Contact"}</div>
                {design.title && <div className="text-xs text-gray-500 dark:text-gray-400">{design.title}</div>}
              </div>
              <div className="space-y-2">
                {currentBlocks.includes("contact") && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded bg-gray-100 dark:bg-gray-800">
                    <span className="text-xs text-gray-500 dark:text-gray-400">📱</span>
                    <span className="text-xs">{design.phone || "+1 (555) 000-0000"}</span>
                  </div>
                )}
                {currentBlocks.includes("about") && design.bio && (
                  <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-3">{design.bio}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Blocks</h2>
            <div className="grid grid-cols-3 gap-3">
              {BLOCKS.map((b) => (
                <button
                  key={b.key}
                  onClick={() => toggleBlock(b.key)}
                  className={`p-3 rounded border text-sm transition ${
                    currentBlocks.includes(b.key)
                      ? "bg-blue-50 border-blue-500 text-blue-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Style</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Theme</label>
                <div className="flex gap-2">
                  {["light", "dark"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setSettings({ ...settings, theme: t })}
                      className={`flex-1 py-2 rounded border text-xs font-medium transition ${
                        settings.theme === t
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Main color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={settings.mainColor || "#2563eb"}
                    onChange={(e) => setSettings({ ...settings, mainColor: e.target.value })}
                    className="w-10 h-10 rounded-none cursor-pointer border-0"
                  />
                  <span className="text-xs text-gray-500">{settings.mainColor || "#2563eb"}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Publish</h2>
            <div className="space-y-3">
              <label className="block text-xs font-medium text-gray-500 mb-1">Page URL</label>
              <div className="flex gap-2">
                <span className="text-xs text-gray-500 font-mono">/{host}</span>
                <input
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
                <p className="text-xs text-gray-400">{`/c/<code> links never break when you change a username.`}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mt-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Custom design (optional)</h3>
                <div className="flex items-center gap-2 mb-3">
                  <input
                    id="custom-enabled"
                    type="checkbox"
                    checked={customDesign.enabled}
                    onChange={(e) => setCustomDesign({ ...customDesign, enabled: e.target.checked })}
                    className="rounded"
                  />
                  <label htmlFor="custom-enabled" className="text-sm text-gray-700">
                    Enable custom CSS / HTML
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">CSS</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                    rows={4}
                    value={customDesign.css ?? ""}
                    onChange={(e) => setCustomDesign({ ...customDesign, css: e.target.value })}
                    placeholder="/* custom CSS */"
                  />
                </div>
                <div className="mt-3">
                  <label className="block text-xs font-medium text-gray-500 mb-1">HTML</label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                    rows={4}
                    value={customDesign.html ?? ""}
                    onChange={(e) => setCustomDesign({ ...customDesign, html: e.target.value })}
                    placeholder="&lt;div&gt;{{name}}&lt;/div&gt;"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Sanitized on the server: no scripts, event handlers, iframes, forms or unsafe URLs.
                  CSS is scoped to this page.
                </p>
              </div>

              <button
              onClick={publish}
              disabled={saving || !username}
              className="w-full py-3 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" /> {saving ? "Publishing…" : "Publish page"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
