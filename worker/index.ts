import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL = process.env.SUPABASE_URL!
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS ?? "5000")
const HEARTBEAT_INTERVAL_MS = Number(process.env.HEARTBEAT_INTERVAL_MS ?? "15000")
const MAX_ATTEMPTS = Number(process.env.MAX_ATTEMPTS ?? "3")

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

// Pluggable generator interface. Copilot (or another tool) can be added here later.
import { generateDesign } from "./generator"

let currentJobId: string | null = null
let heartbeatTimer: NodeJS.Timeout | null = null

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer)
    heartbeatTimer = null
  }
}

function startHeartbeat(jobId: string) {
  stopHeartbeat()
  heartbeatTimer = setInterval(async () => {
    await supabase.from("jobs").update({ heartbeat: new Date().toISOString() }).eq("id", jobId)
  }, HEARTBEAT_INTERVAL_MS)
}

async function claimJob() {
  const { data, error } = await supabase
    .from("jobs")
    .select("*, orders(*, clients(*))")
    .eq("status", "queued")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle()
  if (error || !data) return null
  const job = data as any
  const { error: updErr } = await supabase
    .from("jobs")
    .update({ status: "running", claimed_at: new Date().toISOString(), attempts: (job.attempts ?? 0) + 1 })
    .eq("id", job.id)
  if (updErr) return null
  return job
}

async function finishJob(jobId: string, status: "done" | "failed", error?: string) {
  stopHeartbeat()
  await supabase
    .from("jobs")
    .update({ status, error: error ?? null, updated_at: new Date().toISOString() })
    .eq("id", jobId)
}

async function processJob(job: any) {
  currentJobId = job.id
  const order = job.orders
  console.log(`[${new Date().toISOString()}] Processing job ${job.id} for order ${order.order_id}`)

  try {
    startHeartbeat(job.id)

    // Build a temp working folder for this order (OpenCode gets only this).
    const tmpDir = `/tmp/nodex-link-${order.order_id}-${job.id}`
    // NOTE: in a real containerized run, create and restrict this dir per order.

    const design = await generateDesign({ order, tmpDir, skill: "worker/skill.md" })

    // Persist design + settings to the order; worker does all uploads (no secret key in OpenCode).
    await supabase.from("orders").update({
      design: design.content ?? design,
      settings: design.settings ?? {},
      status: "For review",
      updated_at: new Date().toISOString(),
    }).eq("id", order.id)

    await finishJob(job.id, "done")
    console.log(`[${new Date().toISOString()}] Job ${job.id} done — order ${order.order_id} sent to review`)
  } catch (err: any) {
    console.error(`[${new Date().toISOString()}] Job ${job.id} failed:`, err.message)
    const attempts = (job.attempts ?? 0) + 1
    if (attempts >= MAX_ATTEMPTS) {
      await supabase.from("orders").update({ status: "Failed", updated_at: new Date().toISOString() }).eq("id", order.id)
      await finishJob(job.id, "failed", err.message)
    } else {
      await supabase.from("jobs").update({ status: "queued", error: err.message, updated_at: new Date().toISOString() }).eq("id", job.id)
    }
  } finally {
    stopHeartbeat()
    currentJobId = null
  }
}

async function main() {
  console.log("Nodex Link Studio worker started")
  while (true) {
    const job = await claimJob()
    if (job) await processJob(job)
    else await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS))
  }
}

main().catch((err) => {
  console.error("Worker fatal:", err)
  process.exit(1)
})
