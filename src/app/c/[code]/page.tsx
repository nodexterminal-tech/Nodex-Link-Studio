"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

export const dynamic = "force-dynamic"

export default function CardLinkPage() {
  const supabase = createClient()
  const router = useRouter()
  const params = useParams<{ code: string }>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function resolve() {
      const { data: card } = await supabase
        .from("cards")
        .select("page_id")
        .eq("card_id", params.code)
        .single()
      if (!card) {
        setLoading(false)
        return
      }
      const { data: page } = await supabase
        .from("pages")
        .select("username")
        .eq("id", card.page_id)
        .single()
      if (page?.username) {
        // Bump scan count (best-effort)
        const { data: cur } = await supabase
          .from("pages")
          .select("scan_count")
          .eq("id", card.page_id)
          .single()
        await supabase
          .from("pages")
          .update({ scan_count: ((cur?.scan_count ?? 0) + 1) })
          .eq("id", card.page_id)
        router.push(`/${page.username}`)
      }
      setLoading(false)
    }
    resolve()
  }, [supabase, params.code, router])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }
  return null
}
