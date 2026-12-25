import { createClient } from "@/lib/supabase/server"
import { Tables } from "@/types/database"
import { notFound } from "next/navigation"
import { ExternalLink, Phone, Mail, MapPin, Clock, Download } from "lucide-react"
import { downloadVCard } from "@/components/vcard"
import { sanitizeCustomDesign, scopeCss } from "@/lib/sanitize"

type Page = Tables<"pages">
type Order = Tables<"orders">
export const dynamic = "force-dynamic"

export default async function PublicPage({
  params,
}: {
  params: { username: string }
}) {
  const supabase = await createClient()
  const { data: page, error } = await supabase
    .from("pages")
    .select("*, orders(*, clients(*))")
    .eq("username", params.username)
    .single()

  if (error || !page) {
    notFound()
  }

  const order = (page as any).orders as Order | null
  if (!order || page.live === false) {
    return <UnavailablePage />
  }

  // Check token expiry for non-published orders
  if (order.status !== "Published" && new Date(order.token_expires_at) < new Date()) {
    return <UnavailablePage />
  }

  const design = (order.design ?? {}) as any
  const settings = (order.settings ?? {}) as any
  const customRaw = (order.custom_design ?? {}) as any
  const contacts = (design.contacts ?? {}) as Record<string, { value: string; show: boolean }>
  const publicContacts = Object.entries(contacts).filter(([, c]) => c.show && c.value)

  const custom = sanitizeCustomDesign(customRaw?.css ?? "", customRaw?.html ?? "")
  const scope = `nls-${page.id}`
  const scopedCss = customRaw?.enabled ? scopeCss(custom.css, scope) : ""

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicPageContent
        username={params.username}
        design={design}
        settings={settings}
        contacts={publicContacts}
        customCss={scopedCss}
        customHtml={customRaw?.enabled ? custom.html : ""}
        scope={scope}
        order={order}
      />
    </div>
  )
}

function UnavailablePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
        <Clock className="w-8 h-8 text-red-600" />
      </div>
      <h1 className="text-xl font-bold text-gray-900">Unavailable</h1>
      <p className="text-gray-500 mt-2">This page is not available at the moment.</p>
    </div>
  )
}

function PublicPageContent({
  design,
  settings,
  contacts,
  customCss,
  customHtml,
  scope,
}: {
  username: string
  design: any
  settings: any
  contacts: [string, { value: string; show: boolean }][]
  customCss: string
  customHtml: string
  scope: string
  order: Order
}) {
  const primaryColor = settings?.mainColor || "#2563eb"
  const theme = settings?.theme || "light"
  const blocks = settings?.blocks ?? ["profile", "contact", "social", "about", "location"]
  const isDark = theme === "dark"

  return (
    <div
      className={`max-w-md mx-auto pt-6 pb-12 ${
        isDark ? "bg-gray-900 text-white" : "bg-white text-gray-900"
      } min-h-screen`}
    >
      {/* Profile block */}
      {blocks.includes("profile") && (
        <section className="px-6 py-8 text-center">
          {design.photoUrl && (
            <img
              src={design.photoUrl}
              alt="Profile"
              className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-gray-200 dark:border-gray-700"
            />
          )}
          <h1 className="text-2xl font-bold mb-1">{design.name || "Contact"}</h1>
          {design.title && (
            <p className="text-sm text-gray-500 dark:text-gray-400">{design.title}</p>
          )}
          {design.bio && (
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-3 max-w-xs mx-auto leading-relaxed">
              {design.bio}
            </p>
          )}
        </section>
      )}

      {/* Contact buttons block */}
      {blocks.includes("contact") && contacts.length > 0 && (
        <section className="px-6 pb-8">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-6 px-6">
            Contact
          </h2>
          <div className="space-y-3 px-6">
            {contacts.map(([key, c]) => {
              const Icon =
                key === "phone" ? Phone : key === "email" ? Mail : MapPin
              const href =
                key === "phone" ? `tel:${c.value}` : key === "email" ? `mailto:${c.value}` : c.value
              return (
                <a
                  key={key}
                  href={href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium transition hover:bg-blue-50 dark:hover:bg-blue-900/30"
                  style={{ borderLeft: `4px solid ${primaryColor}` }}
                >
                  <Icon className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>{c.value}</span>
                  <ExternalLink className="w-3 h-3 ml-auto opacity-50" />
                </a>
              )
            })}
          </div>
        </section>
      )}

      {/* Social links block */}
      {blocks.includes("social") && contacts.some(([k]) => k === "social") && (
        <section className="px-6 pb-8">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 px-6">
            Social
          </h2>
          <div className="flex gap-3 px-6">
            {contacts
              .filter(([k]) => k === "social")
              .map(([, c]) => (
                <a
                  key={c.value}
                  href={c.value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center bg-white dark:bg-gray-800 text-sm transition hover:bg-blue-50 dark:hover:bg-blue-900/30"
                  style={{ color: primaryColor }}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              ))}
          </div>
        </section>
      )}

      {/* About block */}
      {blocks.includes("about") && design.bio && (
        <section className="px-6 pb-8">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 px-6">
            About
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 px-6 leading-relaxed">
            {design.bio}
          </p>
        </section>
      )}

      {/* Location block */}
      {blocks.includes("location") && contacts.some(([k]) => k === "location") && (
        <section className="px-6 pb-8">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 px-6">
            Location
          </h2>
          <div className="flex items-center gap-3 px-6 pb-4">
            <MapPin className="w-4 h-4" style={{ color: primaryColor }} />
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {contacts.find(([k]) => k === "location")?.[1].value}
            </p>
          </div>
        </section>
      )}

      {/* vCard download (only public contacts) */}
      {contacts.length > 0 && (
        <section className="px-6 pb-8 text-center">
          <button
            onClick={() =>
              downloadVCard({
                name: design.name || "Contact",
                title: design.title || "",
                contacts: Object.fromEntries(contacts),
              })
            }
            className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-900/30 transition"
          >
            <Download className="w-3 h-3" /> Save contact (vCard)
          </button>
        </section>
      )}

      {/* Custom design (server-sanitized, CSS scoped to this page) */}
      {customHtml && (
        <section className={`px-6 pb-8 ${scope}`}>
          <style>{customCss}</style>
          <div dangerouslySetInnerHTML={{ __html: customHtml }} />
        </section>
      )}
    </div>
  )
}
