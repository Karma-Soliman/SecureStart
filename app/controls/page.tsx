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
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-4 text-3xl font-bold">Security Controls</h1>
      <p className="mb-8">Explore common security practices and learn how to apply them to your projects.</p>
      <ControlsLibrary categories={categories} />
    </main>
  )
}
