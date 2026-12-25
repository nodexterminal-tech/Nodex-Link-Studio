"use client"

import { createClient } from "@/lib/supabase/client"
import { Tables } from "@/types/database"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { Topbar } from "@/components/topbar"
import { Button } from "@/components/button"
import {
  LayoutDashboard,
  Store,
  Loader2,
  AlertCircle,
  Inbox,
  Clock,
  CheckCircle,
} from "lucide-react"

type Order = Tables<"orders">

type OrderWithClient = Order & {
  clients: { name: string } | null
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.FC<{ className?: string }>; color: string }> = {
  Sent: { label: "Sent", icon: Inbox, color: "bg-info/10 text-info border-info/20" },
  Submitted: { label: "Submitted", icon: Clock, color: "bg-warning/10 text-warning border-warning/20" },
  Generating: { label: "Generating", icon: Loader2, color: "bg-info/10 text-info border-info/20 animate-spin" },
  "For review": { label: "For review", icon: AlertCircle, color: "bg-warning/10 text-warning border-warning/20" },
  Approved: { label: "Approved", icon: CheckCircle, color: "bg-success/10 text-success border-success/20" },
  Published: { label: "Published", icon: CheckCircle, color: "bg-success/10 text-success border-success/20" },
  Failed: { label: "Failed", icon: AlertCircle, color: "bg-danger/10 text-danger border-danger/20" },
}

export default function DashboardPage() {
  const supabase = createClient()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [orders, setOrders] = useState<OrderWithClient[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false

    void (async () => {
      setError("")
      try {
        const { data, error: err } = await supabase
          .from("orders")
          .select("*, clients(name)")
          .order("created_at", { ascending: false })
          .limit(50)
        if (err) throw err
        if (!cancelled) setOrders((data || []) as OrderWithClient[])
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load orders")
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [supabase])

  async function reload() {
    setError("")
    try {
      const { data, error: err } = await supabase
        .from("orders")
        .select("*, clients(name)")
        .order("created_at", { ascending: false })
        .limit(50)
      if (err) throw err
      setOrders((data || []) as OrderWithClient[])
      setLoading(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load orders")
      setLoading(false)
    }
  }

  function status(label: string) {
    const cfg = STATUS_CONFIG[label] ?? STATUS_CONFIG.Sent
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${cfg.color}`}>
        <cfg.icon className="w-3 h-3" /> {cfg.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
        <div className="w-10 h-10 rounded-full bg-danger/10 flex items-center justify-center mb-3">
          <AlertCircle className="w-5 h-5 text-danger" />
        </div>
        <h2 className="text-base font-semibold text-text mb-1">Unable to load dashboard</h2>
        <p className="text-sm text-muted mb-4">{error}</p>
        <Button onClick={reload} variant="secondary" size="sm">
          Try again
        </Button>
      </div>
    )
  }

  const counts = {
    new: orders.filter((o) => o.status === "Sent" || o.status === "Submitted").length,
    failed: orders.filter((o) => o.status === "Failed").length,
    published: orders.filter((o) => o.status === "Published").length,
    total: orders.length,
  }

  return (
    <div className="relative">
      <Sidebar collapsed={!sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />
      <div className="flex flex-col md:ml-64">
        <Topbar />
        <div className="p-6">
          {/* Mobile toggle */}
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="p-2 text-muted hover:text-text rounded-md md:hidden"
            aria-label="Toggle sidebar"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          <div className="mt-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-xl font-semibold text-text">Overview</h1>
                <p className="text-sm text-muted">What needs attention across your orders.</p>
              </div>
              <Button variant="primary" size="sm">
                <Store className="w-3 h-3 mr-2" /> New order
              </Button>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                label="New orders"
                value={counts.new}
                icon={Store}
                color="border-info/20 bg-info/5 text-info"
              />
              <StatCard
                label="Failed jobs"
                value={counts.failed}
                icon={AlertCircle}
                color="border-danger/20 bg-danger/5 text-danger"
              />
              <StatCard
                label="Published"
                value={counts.published}
                icon={CheckCircle}
                color="border-success/20 bg-success/5 text-success"
              />
              <StatCard
                label="Total"
                value={counts.total}
                icon={LayoutDashboard}
                color="border-border bg-surface text-text"
              />
            </div>

            {/* Empty state */}
            {orders.length === 0 && (
              <div className="rounded-xl bg-surface border border-border p-12 text-center">
                <div className="w-12 h-12 rounded-full bg-info/10 flex items-center justify-center mx-auto mb-4">
                  <Inbox className="w-6 h-6 text-info" />
                </div>
                <h2 className="text-base font-semibold text-text mb-2">No orders yet</h2>
                <p className="text-sm text-muted mb-6 max-w-xs mx-auto">
                  Create your first order to get started. Clients will receive a private questionnaire link.
                </p>
                <Button variant="primary" size="sm">
                  <Store className="w-3 h-3 mr-2" /> New order
                </Button>
              </div>
            )}

            {/* Orders list */}
            {orders.length > 0 && (
              <div className="rounded-xl bg-surface border border-border shadow-sm">
                <div className="border-b border-border px-6 py-4">
                  <h2 className="text-xs font-semibold text-muted uppercase tracking-wider">Recent orders</h2>
                </div>
                <table className="w-full text-left divide-y divide-border">
                  <thead>
                    <tr>
                      <th className="whitespace-nowrap px-6 py-3 text-xs font-semibold text-muted">
                        Order ID
                      </th>
                      <th className="whitespace-nowrap px-6 py-3 text-xs font-semibold text-muted">
                        Client
                      </th>
                      <th className="whitespace-nowrap px-6 py-3 text-xs font-semibold text-muted">
                        Status
                      </th>
                      <th className="px-6 py-3 text-xs font-semibold text-muted text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-background/30 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-text">
                          {order.order_id}
                        </td>
                        <td className="px-6 py-4 text-sm text-text">
                          {(order.clients?.name ?? "—")}
                        </td>
                        <td className="px-6 py-4">{status(order.status)}</td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/orders/${order.id}`)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  )
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string
  value: number
  icon: React.FC<{ className?: string }>
  color: string
}) {
  return (
    <div className={`rounded-lg border p-4 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="text-lg font-bold text-text">{value}</p>
        </div>
        <div className="w-8 h-8 rounded-md bg-surface/50 flex items-center justify-center">
          <Icon className="w-4 h-4 text-muted" />
        </div>
      </div>
    </div>
  )
}
