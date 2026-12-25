"use client"

import { useRouter, useParams } from "next/navigation"
import { useEffect } from "react"
import { CheckCircle } from "lucide-react"

export const dynamic = "force-dynamic"

export default function ThanksPage() {
  const router = useRouter()
  const params = useParams<{ token: string }>()

  useEffect(() => {
    // no-op placeholder; token handled in questionnaire submit
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-gray-50">
      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
        <CheckCircle className="w-6 h-6 text-green-600" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Thank you!</h1>
      <p className="text-gray-500 mb-6">
        Your questionnaire has been submitted. The admin will review and create your page.
      </p>
      <button
        onClick={() => router.push("/")}
        className="text-blue-600 hover:underline text-sm"
      >
        Back home
      </button>
    </div>
  )
}
