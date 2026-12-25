import { writeFileSync, mkdirSync } from "fs"
import { join } from "path"

// Pluggable generator interface.
// Replace generateDesign() with a real OpenCode headless integration (per current OpenCode docs).
// Copilot can be added here later as a backup generator behind this same interface.

export interface GenerateInput {
  order: any
  tmpDir: string
  skill: string
}

export interface DesignOutput {
  content: any
  settings: any
  customDesign?: { css?: string; html?: string }
}

export async function generateDesign(input: GenerateInput): Promise<DesignOutput> {
  const { order, tmpDir, skill } = input
  const answers = order.answers ?? {}

  // STUB: This is where OpenCode headless runs with the skill file and produces the design.
  // OpenCode receives only the tmpDir + skill, placeholders instead of real PII, and treats
  // client text/reference pages as untrusted data.
  mkdirSync(tmpDir, { recursive: true })
  writeFileSync(join(tmpDir, "skill.md"), skill)
  writeFileSync(join(tmpDir, "order.json"), JSON.stringify({ answers, order_id: order.order_id }, null, 2))

  const content = {
    name: answers.name ?? "Contact",
    title: answers.title ?? "",
    bio: answers.bio ?? "",
    photoUrl: answers.photoUrl ?? "",
    contacts: answers.contacts ?? {},
  }

  const settings = {
    blocks: ["profile", "contact", "social", "about", "location"],
    theme: answers.theme ?? "light",
    mainColor: answers.mainColor ?? "#2563eb",
    mood: answers.mood ?? "professional",
  }

  console.log(`[generateDesign] Stub design for order ${order.order_id} (tmpDir=${tmpDir})`)
  return { content, settings }
}
