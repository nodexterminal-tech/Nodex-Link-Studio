"use client"

import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/button"
import { Input } from "@/components/input"
import { Mail, Lock } from "lucide-react"

export default function LoginPage() {
  const supabase = createClient()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.push("/dashboard")
    })
  }, [supabase, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-[400px]">
        <div className="mx-auto mt-12 mb-8 flex w-12 h-12 items-center justify-center rounded-lg bg-accent">
          <span className="text-[16px] font-bold text-surface">NL</span>
        </div>

        <div className="rounded-xl bg-surface border border-border shadow-sm">
          <div className="px-6 py-4 border-b border-border">
            <h1 className="text-lg font-semibold text-text">Sign in</h1>
            <p className="mt-1 text-sm text-muted">
              Nodex Link Studio admin access
            </p>
          </div>

          <div className="px-6 py-5 space-y-4">
            {error && (
              <div className="rounded-md border border-danger/20 bg-danger/5 p-3 text-danger text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -mt-2 w-4 h-4 text-muted" />
                  <Input
                    type="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -mt-2 w-4 h-4 text-muted" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-9"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </div>

          <div className="px-6 py-4 border-t border-border">
            <p className="text-xs text-muted text-center">
              Create your admin account in Supabase Authentication first.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
