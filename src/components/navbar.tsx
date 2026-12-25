"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { LogOut, LayoutDashboard, Store, CreditCard, Users, Settings, Copy } from "lucide-react"

export function Navbar() {
  const supabase = createClient()
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(() => setLoading(false))
  }, [supabase])

  async function signOut() {
    await supabase.auth.signOut()
    router.push("/login")
  }

  if (loading) return null

  const nav = [
    { href: "/dashboard", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { href: "/orders", label: "Orders", icon: <Store className="w-4 h-4" /> },
    { href: "/sites", label: "Sites", icon: <CreditCard className="w-4 h-4" /> },
    { href: "/cards", label: "Cards", icon: <CreditCard className="w-4 h-4" /> },
    { href: "/clients", label: "Clients", icon: <Users className="w-4 h-4" /> },
    { href: "/settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ]

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-900">Nodex Link Studio</span>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition hover:bg-gray-100"
              >
                {item.icon} {item.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.origin)
              }}
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md"
              title="Copy app URL"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={signOut}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-md"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
