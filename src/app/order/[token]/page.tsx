"use client"

import { createClient } from "@/lib/supabase/client"
import { useRouter, useParams } from "next/navigation"
import { useState, useEffect, useCallback } from "react"
import { Loader2, ArrowLeft, Mail, Phone, MessageCircle, Video, Link, Image, MapPin, ShoppingBag, Calendar, TextQuote } from "lucide-react"

export const dynamic = "force-dynamic"

const STEPS = [
  { id: "purpose", label: "Purpose" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact and links" },
  { id: "references", label: "References" },
  { id: "style", label: "Style" },
  { id: "else", label: "Anything else" },
  { id: "consent", label: "Consent" },
]

const PRIVACY_NOTICE =
  "Placeholder Privacy Notice — for legal review only. We use your details to build your contact page, including AI-assisted design. Details marked public are published on your page. You confirm you have the right to use anything you upload."

type Answers = {
  purpose?: string
  visitorAction?: string
  name?: string
  title?: string
  bio?: string
  photoUrl?: string
  photoFile?: File
  contacts?: Record<string, { value: string; show: boolean }>
  references?: Array<{ url: string; likes: string[] }>
  mood?: string
  theme?: "light" | "dark"
  mainColor?: string
  anythingElse?: string
  consentBuild?: boolean
  consentPublish?: boolean
  consentVersion?: string
  consentedAt?: string
}

const EMPTY_ANSWERS: Answers = {}

const CONTACT_FIELDS = [
  { key: "phone", label: "Phone", icon: <Phone className="w-4 h-4" />, defaultShow: false },
  { key: "email", label: "Email", icon: <Mail className="w-4 h-4" />, defaultShow: true },
  { key: "whatsapp", label: "WhatsApp", icon: <MessageCircle className="w-4 h-4" />, defaultShow: true },
  { key: "messenger", label: "Messenger", icon: <MessageCircle className="w-4 h-4" />, defaultShow: true },
  { key: "viber", label: "Viber", icon: <Phone className="w-4 h-4" />, defaultShow: true },
  { key: "social", label: "Social links", icon: <Video className="w-4 h-4" />, defaultShow: true },
  { key: "portfolio", label: "Portfolio", icon: <Image className="w-4 h-4" />, defaultShow: true },
  { key: "shop", label: "Shop", icon: <ShoppingBag className="w-4 h-4" />, defaultShow: true },
  { key: "booking", label: "Booking", icon: <Calendar className="w-4 h-4" />, defaultShow: true },
  { key: "location", label: "Location", icon: <MapPin className="w-4 h-4" />, defaultShow: false },
]

export default function QuestionnairePage() {
  const supabase = createClient()
  const router = useRouter()
  const params = useParams<{ token: string }>()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>(() => {
    if (typeof window === "undefined") return EMPTY_ANSWERS
    try {
      const raw = localStorage.getItem(`nls:answers:${params.token}`)
      return raw ? (JSON.parse(raw) as Answers) : EMPTY_ANSWERS
    } catch {
      return EMPTY_ANSWERS
    }
  })
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const autosave = useCallback(() => {
    if (typeof window === "undefined") return
    try {
      localStorage.setItem(`nls:answers:${params.token}`, JSON.stringify(answers))
    } catch {}
  }, [answers, params.token])

  useEffect(() => {
    autosave()
  }, [answers, autosave])

  useEffect(() => {
    loadOrder()
  }, [supabase, params.token])

  async function loadOrder() {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("token", params.token)
      .single()
    if (error || !data) {
      setError("Invalid or expired order link.")
      setLoading(false)
      return
    }
    const now = new Date()
    if (new Date(data.token_expires_at) < now) {
      setError("This order link has expired.")
      setLoading(false)
      return
    }
    setOrder(data)
    if (data.answers && Object.keys(data.answers).length > 0) {
      setAnswers(data.answers)
    }
    setLoading(false)
  }

  function goNext() {
    if (step < STEPS.length - 1) setStep(step + 1)
  }
  function goPrev() {
    if (step > 0) setStep(step - 1)
  }

  function setField<K extends keyof Answers>(key: K, value: Answers[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }))
  }

  function toggleContact(key: string) {
    setAnswers((prev) => {
      const contacts = { ...(prev.contacts ?? {}) }
      const cur = contacts[key] ?? { value: "", show: CONTACT_FIELDS.find((f) => f.key === key)!.defaultShow }
      contacts[key] = { ...cur, show: !cur.show }
      return { ...prev, contacts }
    })
  }

  function setContactValue(key: string, value: string) {
    setAnswers((prev) => {
      const contacts = { ...(prev.contacts ?? {}) }
      contacts[key] = { ...(contacts[key] ?? { value: "", show: false }), value }
      return { ...prev, contacts }
    })
  }

  async function uploadPhoto(file: File) {
    setUploading(true)
    try {
      const fileExt = file.name.split(".").pop()
      const fileName = `${params.token}/${crypto.randomUUID()}.${fileExt}`
      const { error } = await supabase.storage
        .from("questionnaire-uploads")
        .upload(fileName, file)
      if (error) throw error
      const { data } = supabase.storage.from("questionnaire-uploads").getPublicUrl(fileName)
      setField("photoUrl", data.publicUrl)
    } catch (e: any) {
      setError(e.message || "Upload failed")
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      const toSave: Answers = { ...answers, consentedAt: new Date().toISOString(), consentVersion: "v1-placeholder" }
      const { error } = await supabase
        .from("orders")
        .update({ answers: toSave, status: "Submitted" })
        .eq("token", params.token)
      if (error) throw error
      localStorage.removeItem(`nls:answers:${params.token}`)
      router.push(`/order/${params.token}/thanks`)
    } catch (e: any) {
      setError(e.message || "Failed to submit")
      setSubmitting(false)
    }
  }

  const current = STEPS[step]
  const progress = ((step) / (STEPS.length - 1)) * 100

  const hasContact = answers.contacts
    ? Object.values(answers.contacts).some((c) => c.value.trim())
    : false

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }
  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center text-center p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Couldn't load questionnaire</h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <button onClick={() => router.push("/")} className="text-blue-600 hover:underline">
          Go home
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <nav className="max-w-2xl mx-auto mb-6 px-4">
        <button
          onClick={() => router.push("/")}
          className="text-gray-500 hover:text-gray-900 text-sm flex items-center gap-1"
        >
          <ArrowLeft className="w-3 h-3" /> Nodex Link Studio
        </button>
      </nav>

      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-lg font-bold text-gray-900">Client questionnaire</h1>
          <p className="text-sm text-gray-500 mt-1">
            Order {order.order_id} &bull; {order.clients?.name ?? "Client"}
          </p>
          <div className="mt-4 h-1.5 w-full bg-gray-200 rounded overflow-hidden">
            <div className={`h-full bg-blue-600 transition duration-300`} style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">
            Step {step + 1} of {STEPS.length} &mdash; {current.label}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {step === 0 && (
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">What is this page for?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["personal", "freelancer", "business"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setField("purpose", p)}
                    className={`p-3 border rounded-lg text-sm transition ${
                      answers.purpose === p
                        ? "bg-blue-50 border-blue-500 text-blue-700 font-medium"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Main visitor action</label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={answers.visitorAction || ""}
                  onChange={(e) => setField("visitorAction", e.target.value)}
                >
                  <option value="">Choose an action</option>
                  <option value="save contact">Save contact</option>
                  <option value="message">Message</option>
                  <option value="view work">View work</option>
                  <option value="book">Book</option>
                </select>
              </div>
            </section>
          )}

          {step === 1 && (
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">About you</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                <input
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={answers.name || ""}
                  onChange={(e) => setField("name", e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title or business</label>
                <input
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={answers.title || ""}
                  onChange={(e) => setField("title", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio <span className="text-xs text-gray-400">(about 160 characters)</span></label>
                <textarea
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  rows={4}
                  value={answers.bio || ""}
                  onChange={(e) => setField("bio", e.target.value)}
                  maxLength={160}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {answers.bio?.length ?? 0} / 160 characters
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Photo or logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) uploadPhoto(file)
                  }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {answers.photoUrl && (
                  <p className="text-xs text-green-600 mt-1">Photo uploaded.</p>
                )}
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Contact and links</h2>
              <p className="text-sm text-gray-500">
                Add at least one contact. Each has a show/hide switch; phone and location start hidden.
              </p>
              <div className="space-y-3">
                {CONTACT_FIELDS.map((field) => (
                  <div key={field.key} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center gap-3 mb-2">
                      {field.icon}
                      <label className="flex-1 text-sm font-medium text-gray-700 cursor-pointer" onClick={() => toggleContact(field.key)}>
                        {field.label}
                      </label>
                      <button
                        onClick={() => toggleContact(field.key)}
                        className={`rounded-full w-5 h-5 border transition ${
                          answers.contacts?.[field.key]?.show ? "bg-blue-600 border-blue-600" : "border-gray-300"
                        }`}
                        aria-pressed={answers.contacts?.[field.key]?.show}
                      />
                    </div>
                    {answers.contacts?.[field.key]?.show && (
                      <input
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        placeholder={field.label}
                        value={answers.contacts?.[field.key]?.value || ""}
                        onChange={(e) => setContactValue(field.key, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
              {!hasContact && (
                <p className="text-sm text-red-600">Please add at least one contact or link.</p>
              )}
            </section>
          )}

          {step === 3 && (
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">References</h2>
              <p className="text-sm text-gray-500">
                Up to 3 sample website links or screenshots, ticking what you like (layout, colors, fonts, mood).
              </p>
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-3 space-y-3">
                    <input
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      placeholder="Website link"
                      value={answers.references?.[i]?.url || ""}
                      onChange={(e) => {
                        const refs = [...(answers.references ?? [])]
                        refs[i] = { ...(refs[i] ?? { url: "", likes: [] }), url: e.target.value }
                        setField("references", refs)
                      }}
                    />
                    <div className="flex gap-2">
                      {["layout", "colors", "fonts", "mood"].map((like) => (
                        <button
                          key={like}
                          type="button"
                          onClick={() => {
                            const refs = [...(answers.references ?? [])]
                            const cur = refs[i] ?? { url: "", likes: [] }
                            const likes = cur.likes.includes(like)
                              ? cur.likes.filter((l) => l !== like)
                              : [...cur.likes, like]
                            refs[i] = { ...cur, likes }
                            setField("references", refs)
                          }}
                          className={`px-2 py-1 rounded text-xs border transition ${
                            answers.references?.[i]?.likes.includes(like)
                              ? "bg-blue-50 border-blue-500 text-blue-700"
                              : "border-gray-200 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {like}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="space-y-6">
              <h2 className="text-base font-semibold text-gray-900">Style</h2>
              <div className="grid grid-cols-2 gap-4">
                {["warm", "professional", "playful", "minimal"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setField("mood", m)}
                    className={`p-3 border rounded-lg text-sm transition ${
                      answers.mood === m
                        ? "bg-blue-50 border-blue-500 text-blue-700 font-medium"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Theme</label>
                <div className="flex gap-2">
                  {["light", "dark"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setField("theme", t as "light" | "dark")}
                      className={`flex-1 py-2 rounded-md border text-sm font-medium transition ${
                        answers.theme === t
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Main color</label>
                <input
                  type="color"
                  className="w-full h-10 border-0 rounded-md cursor-pointer"
                  value={answers.mainColor || "#2563eb"}
                  onChange={(e) => setField("mainColor", e.target.value)}
                />
              </div>
            </section>
          )}

          {step === 5 && (
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-gray-900">Anything else</h2>
              <textarea
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                rows={6}
                value={answers.anythingElse || ""}
                onChange={(e) => setField("anythingElse", e.target.value)}
                placeholder="Free text notes…"
              />
            </section>
          )}

          {step === 6 && (
            <section className="space-y-6">
              <h2 className="text-base font-semibold text-gray-900">Consent</h2>
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <p className="text-sm text-gray-600 mb-3">{PRIVACY_NOTICE}</p>
                <label className="flex items-start gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    required
                    checked={answers.consentBuild === true}
                    onChange={(e) => setField("consentBuild", e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="leading-relaxed">I consent to my details being used to build this page, including AI processing.</span>
                </label>
                <label className="flex items-start gap-3 text-sm text-gray-700 mt-3">
                  <input
                    type="checkbox"
                    required
                    checked={answers.consentPublish === true}
                    onChange={(e) => setField("consentPublish", e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="leading-relaxed">I consent to my details marked public being published on my page.</span>
                </label>
                <label className="flex items-start gap-3 text-sm text-gray-700 mt-3">
                  <input
                    type="checkbox"
                    required
                    className="mt-0.5"
                  />
                  <span className="leading-relaxed">I confirm I have the right to use everything I upload.</span>
                </label>
                <p className="text-xs text-gray-500 mt-3">
                  Notice version: <span className="font-mono">v1-placeholder</span>
                </p>
              </div>
              <p className="text-xs text-gray-400 text-center">
                Your answers autosave as you go. Submitting locks the token.
              </p>
            </section>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-6">
            {step > 0 && (
              <button
                type="button"
                onClick={goPrev}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded"
              >
                Back
              </button>
            )}
            {step === STEPS.length - 1 ? (
              <button
                type="submit"
                disabled={submitting || !answers.name || !hasContact || !answers.consentBuild || !answers.consentPublish}
                className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Submitting…" : "Submit questionnaire"}
              </button>
            ) : (
              <button
                type="button"
                onClick={goNext}
                disabled={!canProceed()}
                className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Next
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )

  function canProceed() {
    if (step === 0) return Boolean(answers.purpose && answers.visitorAction)
    if (step === 1) return Boolean(answers.name)
    if (step === 2) return hasContact
    return true
  }
}
