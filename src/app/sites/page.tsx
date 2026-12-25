"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { Loader2, Eye, EyeOff } from "lucide-react"

export default function SitesPage() {
  const supabase = createClient()
  const [pages, setPages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from("pages")
      .select("*, orders(order_id, clients(name))")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error) setPages(data || [])
        setLoading(false)
      })
  }, [supabase])

  async function toggleLive(id: string, current: boolean) {
    await supabase.from("pages").update({ live: !current }).eq("id", id)
    setPages((p) => p.map((page) => (page.id === id ? { ...page, live: !current } : page)))
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Sites</h1>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-sm text-gray-600">
              <th className="px-6 py-3 font-medium">URL</th>
              <th className="px-6 py-3 font-medium">Order</th>
              <th className="px-6 py-3 font-medium">State</th>
              <th className="px-6 py-3 font-medium">Scans</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {pages.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No published sites yet.
                </td>
              </tr>
            ) : (
              pages.map((page) => {
                const order = (page as any).orders as any
                return (
                  <tr key={page.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      <span className="font-mono truncate max-w-xs block">/{page.username}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {order?.order_id ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={() => toggleLive(page.id, page.live)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition ${
                          page.live
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {page.live ? (
                          <>
                            <Eye className="w-3 h-3" /> Live
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" /> Paused
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {page.scan_count}
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      <a
                        href={`/${page.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        Open
                      </a>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-gray-500">
        Paused pages show a simple “unavailable” message to visitors.
      </p>
    </div>
  )
}
