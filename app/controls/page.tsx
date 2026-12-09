import type { Metadata } from "next"
import { getControls } from "@/lib/controls"
import ControlsLibrary from "@/components/ControlsLibrary"

export const metadata: Metadata = {
  title: "Security Controls | SecureStart",
  description: "Browse essential security controls and practical recommendations for web projects.",
}

export default async function ControlsPage() {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  const controls = await getControls()
  const categories = [...new Set(controls.map((control) => control.category))]
  return (
    <main className="page-shell">
      <div className="page-heading"><p className="eyebrow">Build your understanding</p><h1>Security controls</h1><p>Good security starts with the essentials. Explore practical guidance you can bring to every project.</p></div>
      <ControlsLibrary categories={categories} />
    </main>
  )
}
