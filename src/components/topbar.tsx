"use client"

import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Copy } from "lucide-react"

export function Topbar() {
  const supabase = createClient()
  const router = useRouter()
  const [user, setUser] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user?.email ?? null)
    })
  }, [supabase])

  return (
    <div className="flex h-16 items-center justify-between px-4 border-b border-border bg-surface">
      <div className="flex items-center gap-3">
        <span className="font-semibold text-text">Dashboard</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.origin)
          }}
          className="p-2 text-muted hover:text-text hover:bg-background rounded-md"
          title="Copy app URL"
        >
          <Copy className="w-4 h-4" />
        </button>
        <span className="text-sm text-muted hidden sm:block">{user ?? "Admin"}</span>
      </div>
    </div>
  )
}
