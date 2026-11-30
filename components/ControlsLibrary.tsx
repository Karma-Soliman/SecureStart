"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import type { SecurityControl } from "@/lib/controls"
import { readApiResponse } from "@/lib/client-api"

export default function ControlsLibrary({ categories }: { categories: string[] }) {
  const [category, setCategory] = useState("")
  const [controls, setControls] = useState<SecurityControl[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setError("")
      try {
        const query = category ? `?category=${encodeURIComponent(category)}` : ""
        const response = await fetch(`/api/controls${query}`, { signal: controller.signal })
        const items = await readApiResponse<SecurityControl[]>(response)
        if (!controller.signal.aborted) setControls(items)
      } catch (error) {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Unable to load controls.")
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [category, attempt])

  return (
    <div>
      <label htmlFor="category" className="mb-2 block font-medium">Filter by category</label>
      <select id="category" value={category} onChange={(event) => setCategory(event.target.value)} className="mb-6 rounded border bg-background p-2">
        <option value="">All categories</option>
        {categories.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      {loading ? <p role="status">Loading security controls…</p> : error ? (
        <div role="alert">
          <p>{error}</p>
          <button type="button" className="mt-3 underline" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
        </div>
      ) : controls.length === 0 ? <p>No security controls found.</p> : (
        <ul className="space-y-6">
          {controls.map((control) => (
            <li key={control.id} className="rounded-lg border p-6">
              <p className="mb-2 text-sm">{control.category}</p>
              <h2 className="mb-3 text-xl font-semibold">
                <Link href={`/controls/${control.slug}`} className="underline underline-offset-4">{control.title}</Link>
              </h2>
              <p>{control.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
