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
      <div className="library-toolbar">
        <label htmlFor="category">Filter by category</label>
        <select id="category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      {loading ? <p role="status" className="loading-state">Loading security controls…</p> : error ? (
        <div role="alert">
          <p>{error}</p>
          <button type="button" className="mt-3" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
        </div>
      ) : controls.length === 0 ? <p className="empty-state">No security controls found.</p> : (
        <ul className="controls-grid">
          {controls.map((control) => (
            <li key={control.id}>
              <Link href={`/controls/${control.slug}`} className="control-card">
                <span className="category-badge">{control.category}</span>
                <h2>{control.title}</h2>
                <p>{control.description}</p>
                <span className="text-link">Read the guide</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
