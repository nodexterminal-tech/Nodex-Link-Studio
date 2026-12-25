"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Store,
  CreditCard,
  Users,
  Settings,
  Menu,
  X,
  ChevronRight,
} from "lucide-react"

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/orders", label: "Orders", icon: Store },
  { href: "/sites", label: "Sites", icon: CreditCard },
  { href: "/cards", label: "Cards", icon: CreditCard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
]

interface SidebarProps {
  collapsed?: boolean
  onToggle?: () => void
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const isOpen = !collapsed

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-border transition-all duration-300 ${
      isOpen ? "translate-x-0" : "-translate-x-full"
    } md:relative md:translate-x-0`}>
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
            <span className="text-[10px] font-bold text-surface">NL</span>
          </div>
          <span className="font-semibold text-surface hidden md:block">Nodex Link Studio</span>
        </div>
        <button
          onClick={onToggle}
          className="p-1.5 text-surface/70 hover:text-surface rounded-md md:hidden"
          aria-label="Toggle sidebar"
        >
          {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      <nav className="p-3 space-y-1">
        {NAV.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent/10 text-accent"
                  : "text-muted hover:bg-background hover:text-text",
              ].join(" ")}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className={isActive ? "font-semibold" : ""}>{item.label}</span>
              {isActive && <ChevronRight className="w-3 h-3 ml-auto text-accent" />}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto pt-4 pb-6 px-3 border-t border-border">
        <button className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-danger hover:bg-danger/5 transition-colors">
          <span className="w-4 h-4 shrink-0">
            <svg
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M17 16l4-4m0 0l-4-4m4 4H7" />
            </svg>
          </span>
          Sign out
        </button>
      </div>
    </aside>
  )
}
