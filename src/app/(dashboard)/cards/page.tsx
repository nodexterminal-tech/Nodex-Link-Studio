"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { Loader2, CreditCard, Check, QrCode } from "lucide-react"

const CHECKS = [
  { key: "printed", label: "Printed" },
  { key: "laminated", label: "Laminated" },
  { key: "encoded", label: "Encoded" },
  { key: "tap_tested", label: "Tap-tested" },
  { key: "delivered", label: "Delivered" },
]

export default function CardsPage() {
  const supabase = createClient()
  const [cards, setCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from("cards")
      .select("*, pages(username, orders(order_id))")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error) setCards(data || [])
        setLoading(false)
      })
  }, [supabase])

  async function toggleCheck(id: string, key: string, current: boolean) {
    await supabase.from("cards").update({ [key]: !current }).eq("id", id)
    setCards((c) => c.map((card) => (card.id === id ? { ...card, [key]: !current } : card)))
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Cards</h1>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-sm text-gray-600">
              <th className="px-6 py-3 font-medium">Card ID</th>
              <th className="px-6 py-3 font-medium">Order</th>
              <th className="px-6 py-3 font-medium">Finish</th>
              <th className="px-6 py-3 font-medium">Checks</th>
              <th className="px-6 py-3 font-medium text-right">QR / Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {cards.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No cards yet.
                </td>
              </tr>
            ) : (
              cards.map((card) => {
                const page = (card as any).pages as any
                const order = page?.orders as any
                const done = CHECKS.filter((c) => card[c.key]).length
                return (
                  <tr key={card.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {card.card_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {order?.order_id ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {card.finish ?? "—"}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-1">
                        {CHECKS.map((c) => (
                          <button
                            key={c.key}
                            onClick={() => toggleCheck(card.id, c.key, !!card[c.key])}
                            className={`w-5 h-5 rounded border transition ${
                              card[c.key]
                                ? "bg-green-600 border-green-600"
                                : "border-gray-300"
                            }`}
                            title={c.label}
                          >
                            {card[c.key] && <Check className="w-2.5 h-2.5 text-white" />}
                          </button>
                        ))}
                        <span className="text-xs text-gray-400 ml-2">{done}/{CHECKS.length}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      {page && (
                        <>
                          <a
                            href={`/${page.username}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline mr-3"
                            title="Open page"
                          >
                            <CreditCard className="w-3 h-3" />
                          </a>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(
                                `${window.location.origin}/c/${card.card_id}`
                              )
                            }}
                            className="text-gray-500 hover:text-gray-900"
                            title="Copy card link"
                          >
                            <QrCode className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-gray-500">
        One card record per physical card (e.g. NL-0001-01). Generate a downloadable QR code from the card link.
      </p>
    </div>
  )
}
