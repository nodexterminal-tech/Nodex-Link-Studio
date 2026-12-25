"use client"

import { createClient } from "@/lib/supabase/client"
import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Loader2, ArrowLeft, Copy, RefreshCw } from "lucide-react"

export const dynamic = "force-dynamic"

export default function OrderDetailPage() {
  const supabase = createClient()
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    loadOrder()
  }, [supabase, params.id])

  async function loadOrder() {
    const { data, error } = await supabase
      .from("orders")
      .select("*, clients(name, client_id)")
      .eq("id", params.id)
      .single()
    if (error) {
      setError(error.message)
    } else {
      setOrder(data)
    }
    setLoading(false)
  }

  async function issueNewLink() {
    if (!order) return
    const token = crypto.randomUUID() + crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    const { error } = await supabase
      .from("orders")
      .update({ token, token_expires_at: expiresAt, status: "Sent" })
      .eq("id", params.id)
    if (error) {
      setError(error.message)
    } else {
      loadOrder()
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
          <h1 className="text-2xl font-bold text-gray-900">Order</h1>
        </div>
        {error && (
          <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">
            {error}
          </div>
        )}
        <p className="text-gray-500">Order not found.</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => router.push("/orders")} className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Order {order.order_id}</h1>
        <button
          onClick={() => router.push(`/orders/${order.id}/edit`)}
          className="ml-auto inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded"
        >
          Edit design
        </button>
      </div>
      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">Client</h2>
          <p className="text-gray-900">{order.clients?.name ?? "—"}</p>
          <p className="text-xs text-gray-500 mt-1">{order.clients?.client_id ?? "—"}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">Status</h2>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(order.status)}`}>
            {order.status}
          </span>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">Token</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 break-all font-mono">{order.token}</span>
            <button
              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/order/${order.token}`)}
              className="text-gray-400 hover:text-blue-600"
              title="Copy link"
            >
              <Copy className="w-3 h-3" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Expires {new Date(order.token_expires_at).toLocaleDateString()}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">Public link</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 break-all">{window.location.origin}/order/{order.token}</span>
            <button
              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/order/${order.token}`)}
              className="text-gray-400 hover:text-blue-600"
              title="Copy link"
            >
              <Copy className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Client answers</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={issueNewLink}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded"
            >
              <RefreshCw className="w-3 h-3" /> Issue new link
            </button>
          </div>
        </div>
        <div className="p-6">
          {order.answers && Object.keys(order.answers).length > 0 ? (
            <pre className="text-sm text-gray-600 overflow-x-auto">{JSON.stringify(order.answers, null, 2)}</pre>
          ) : (
            <p className="text-gray-500">No answers submitted yet.</p>
          )}
        </div>
      </div>

      {order.design && Object.keys(order.design).length > 0 && (
        <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Design</h2>
          </div>
          <div className="p-6">
            <pre className="text-sm text-gray-600 overflow-x-auto">{JSON.stringify(order.design, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  )
}

function statusColor(status: string) {
  const map: Record<string, string> = {
    Sent: "bg-blue-100 text-blue-800",
    Submitted: "bg-purple-100 text-purple-800",
    Generating: "bg-orange-100 text-orange-800",
    "For review": "bg-yellow-100 text-yellow-800",
    Approved: "bg-indigo-100 text-indigo-800",
    Published: "bg-green-100 text-green-800",
    Failed: "bg-red-100 text-red-800",
  }
  return map[status] || "bg-gray-100 text-gray-800"
}
