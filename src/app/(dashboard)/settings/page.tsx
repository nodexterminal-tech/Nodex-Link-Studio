"use client"

import { createClient } from "@/lib/supabase/client"
import { useState, useEffect } from "react"
import { Loader2, Settings as SettingsIcon } from "lucide-react"

export default function SettingsPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [tokenExpiry, setTokenExpiry] = useState(7)
  const [aiModel, setAiModel] = useState("")
  const [dailyLimit, setDailyLimit] = useState("")
  const [messageTemplate, setMessageTemplate] = useState("")
  const [domain, setDomain] = useState("")

  useEffect(() => {
    loadSettings()
  }, [supabase])

  async function loadSettings() {
    const { data } = await supabase.from("settings").select("*").single()
    if (data) {
      setTokenExpiry(data.token_expiry_days ?? 7)
      setAiModel(data.ai_model ?? "")
      setDailyLimit(data.daily_limit ?? "")
      setMessageTemplate(data.message_template ?? "")
      setDomain(data.domain ?? "")
    }
    setLoading(false)
  }

  async function save() {
    setError("")
    setSaving(true)
    try {
      const payload = {
        token_expiry_days: tokenExpiry,
        ai_model: aiModel,
        daily_limit: dailyLimit,
        message_template: messageTemplate,
        domain: domain,
      }
      const { data: existing } = await supabase.from("settings").select("id").single()
      if (existing) {
        await supabase.from("settings").update(payload).eq("id", existing.id)
      } else {
        await supabase.from("settings").insert(payload)
      }
    } catch (e: any) {
      setError(e.message || "Save failed")
    } finally {
      setSaving(false)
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
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-2 mb-6">
        <SettingsIcon className="w-5 h-5" />
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      </div>
      {error && <div className="mb-4 p-3 rounded bg-red-50 text-red-700 border border-red-100">{error}</div>}
      <form onSubmit={(e) => { e.preventDefault(); save() }} className="space-y-5 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">App domain</label>
          <input
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="https://your-app.vercel.app"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Token expiry (days)</label>
          <input
            type="number"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            value={tokenExpiry}
            onChange={(e) => setTokenExpiry(Number(e.target.value) || 7)}
          />
          <p className="text-xs text-gray-500 mt-1">Order links expire after this many days (default 7).</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">AI model</label>
          <input
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            value={aiModel}
            onChange={(e) => setAiModel(e.target.value)}
            placeholder="e.g. gpt-5"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Daily generation limit</label>
          <input
            type="number"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            value={dailyLimit}
            onChange={(e) => setDailyLimit(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message template for sending links</label>
          <textarea
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            rows={3}
            value={messageTemplate}
            onChange={(e) => setMessageTemplate(e.target.value)}
            placeholder="Hi {{name}}, here is your contact page link: {{link}}"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-500">
        Domain, token expiry, AI model, daily generation limit and message template for sending links.
      </p>
    </div>
  )
}
