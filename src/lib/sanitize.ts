export type Sanitized = { css: string; html: string }

const EVENT_HANDLERS = /on\w+\s*=/gi
const SCRIPT_TAG = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi
const BANNED_TAGS = /<\s*\/(?:\s*script|\s*iframe|\s*form|\s*object|\s*embed|\s*applet|\s*svg)[^>]*>/gi
const BANNED_OPEN = /<\s*(script|iframe|form|object|embed|applet|svg)[\s>]/gi
const JS_URL = /(href|src|action|style)\s*=\s*["']?\s*(javascript|data|vbscript):/gi
const STYLE_ATTR = /style\s*=/gi

// Scopes a CSS block so rules only apply inside a page-specific wrapper class.
export function scopeCss(css: string, scope: string): string {
  // Crude but effective: wrap each top-level selector in .scope ...
  return css
    .split("}")
    .map((block) => {
      const trimmed = block.trim()
      if (!trimmed) return ""
      const [selectorPart] = trimmed.split("{")
      if (!selectorPart) return trimmed
      const selectors = selectorPart.split(",").map((s) => {
        const t = s.trim()
        if (!t || t === "*" || t.startsWith("@") || t.includes(":")) return t
        return `.${scope} ${t}`
      })
      return `${selectors.join(",")}{${trimmed.slice(selectorPart.length)}}`
    })
    .join("")
}

export function sanitizeHtml(html: string): string {
  const out = html
    .replace(SCRIPT_TAG, "")
    .replace(BANNED_TAGS, "")
    .replace(BANNED_OPEN, "")
    .replace(EVENT_HANDLERS, "")
    .replace(JS_URL, "")
    .replace(STYLE_ATTR, "")
  return out
}

export function sanitizeCss(css: string): string {
  return css
    .replace(SCRIPT_TAG, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/@import[\s\S]*?;/gi, "")
    .replace(/url\(\s*["']?(javascript|data|vbscript):/gi, "")
}

export function sanitizeCustomDesign(rawCss: string, rawHtml: string): Sanitized {
  return {
    css: sanitizeCss(rawCss ?? ""),
    html: sanitizeHtml(rawHtml ?? ""),
  }
}
