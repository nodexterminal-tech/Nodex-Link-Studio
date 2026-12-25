"use client"

import { createClient } from "@/lib/supabase/client"
import { Tables } from "@/types/database"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Search, Copy } from "lucide-react"

type Order = Tables<"orders">

export default function OrdersPage() {
  const supabase = createClient()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetchOrders()
  }, [supabase])

  async function fetchOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("*, clients(name)")
      .order("created_at", { ascending: false })
    if (!error) setOrders(data || [])
    setLoading(false)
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

  const filtered = orders.filter(
    (o) =>
      o.order_id.toLowerCase().includes(search.toLowerCase()) ||
      (o.status.toLowerCase().includes(search.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Orders</h1>
      <div className="flex items-center gap-4 mb-6">
        <input
          className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Search orders…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          onClick={() => router.push("/orders/new")}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> New order
        </button>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-sm text-gray-600">
                <th className="px-6 py-3 font-medium">Order ID</th>
                <th className="px-6 py-3 font-medium">Client</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Token</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {order.order_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {(order as any).clients?.name ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">
                      {order.token}
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      <button
                        onClick={() => router.push(`/orders/${order.id}`)}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        View
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `${window.location.origin}/order/${order.token}`
                          )
                        }}
                        className="ml-3 text-gray-500 hover:text-gray-900"
                        title="Copy link"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
