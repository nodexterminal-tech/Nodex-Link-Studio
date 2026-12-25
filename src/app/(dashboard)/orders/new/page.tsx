"use client"

import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { ArrowLeft, Loader2 } from "lucide-react"

const LINK_EXPIRY_DAYS = 7

export default function NewOrderPage() {
  const supabase = createClient()
  const router = useRouter()
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [clientMode, setClientMode] = useState<"existing" | "new">("new")
  const [selectedClient, setSelectedClient] = useState<string | null>(null)
  const [newClientName, setNewClientName] = useState("")

  useEffect(() => {
    loadClients()
  }, [supabase])

  async function loadClients() {
    const { data } = await supabase.from("clients").select("*").order("name")
    setClients(data || [])
  }

  async function createOrder() {
    setError("")
    setLoading(true)
    try {
      const orderId = "NL-" + String(Math.floor(1000 + Math.random() * 9000)).padStart(4, "0")
      const token = crypto.randomUUID() + crypto.randomUUID()
      const expiresAt = new Date(Date.now() + LINK_EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString()

      let clientId = selectedClient
      if (clientMode === "new" && newClientName.trim()) {
        const { data: inserted, error: err } = await supabase
          .from("clients")
          .insert({ client_id: "CL-" + String(Math.floor(1000 + Math.random() * 9000)).padStart(4, "0"), name: newClientName.trim() })
          .select("id")
          .single()
        if (err) throw err
        clientId = inserted.id
      }

      const { error: orderErr } = await supabase.from("orders").insert({
        order_id: orderId,
        client_id: clientId,
        status: "Sent",
        token,
        token_expires_at: expiresAt,
      })
      if (orderErr) throw orderErr

      router.push("/orders")
    } catch (e: any) {
      setError(e.message || "Failed to create order")
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-xl">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => router.push("/orders")} className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900">New order</h1>
      </div>
      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">
          {error}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); createOrder() }} className="space-y-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Client</label>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="clientMode"
                value="existing"
                checked={clientMode === "existing"}
                onChange={() => setClientMode("existing")}
              />
              Existing client
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="clientMode"
                value="new"
                checked={clientMode === "new"}
                onChange={() => setClientMode("new")}
              />
              New client
            </label>
          </div>
          {clientMode === "existing" && (
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={selectedClient ?? ""}
              onChange={(e) => setSelectedClient(e.target.value)}
            >
              <option value="">Select a client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.client_id})
                </option>
              ))}
            </select>
          )}
          {clientMode === "new" && (
            <input
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Client name"
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
            />
          )}
        </div>
        <div className="pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500 mb-2">
            Order ID <span className="font-mono text-xs bg-gray-100 px-1">NL-0001</span> (auto-generated) &nbsp;•&nbsp;
            Link expires in {LINK_EXPIRY_DAYS} days
          </p>
        </div>
        <button
          type="submit"
          disabled={!selectedClient && !(clientMode === "new" && newClientName.trim())}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          Create order
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-500">
        Copy the order link and send it to the client.
      </p>
    </div>
  )
}
