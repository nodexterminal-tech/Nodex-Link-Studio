"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"

export default function ClientsPage() {
  const supabase = createClient()
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from("clients")
      .select("*, orders(*, pages(*))")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error) setClients(data || [])
        setLoading(false)
      })
  }, [supabase])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Clients</h1>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-sm text-gray-600">
              <th className="px-6 py-3 font-medium">Client</th>
              <th className="px-6 py-3 font-medium">ID</th>
              <th className="px-6 py-3 font-medium text-right">Orders</th>
              <th className="px-6 py-3 font-medium text-right">Pages</th>
              <th className="px-6 py-3 font-medium text-right">Cards</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {clients.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No clients yet.
                </td>
              </tr>
            ) : (
              clients.map((client) => {
                const orders = (client as any).orders ?? []
                const pages = orders.flatMap((o: any) => o.pages ?? [])
                const cards = pages.flatMap((p: any) => p.cards ?? [])
                return (
                  <tr key={client.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {client.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                      {client.client_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 text-right">
                      {orders.length}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 text-right">
                      {pages.length}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 text-right">
                      {cards.length}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-gray-500">
        Contact details and all orders, pages and cards per client.
      </p>
    </div>
  )
}
