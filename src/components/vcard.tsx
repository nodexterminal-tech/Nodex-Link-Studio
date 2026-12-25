"use client"

export function downloadVCard(opts: {
  name: string
  title: string
  contacts: Record<string, { value: string; show: boolean }>
}) {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${opts.name}`,
    opts.title ? `TITLE:${opts.title}` : "",
  ]

  Object.values(opts.contacts).forEach((c) => {
    if (!c.value) return
    lines.push(`TEL;type=CELL:${c.value}`)
  })

  lines.push("END:VCARD")

  const blob = new Blob([lines.join("\n")], { type: "text/vcard" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${opts.name.replace(/\s+/g, "_")}.vcf`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
