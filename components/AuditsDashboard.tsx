"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import type { Audit } from "@/lib/audit-types"
import { ApiError, readApiResponse } from "@/lib/client-api"

export default function AuditsDashboard() {
  const [audits, setAudits] = useState<Audit[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const [projectName, setProjectName] = useState("")
  const [description, setDescription] = useState("")
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [fields, setFields] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setLoadError("")
      try {
        const response = await fetch("/api/audits", { cache: "no-store", signal: controller.signal })
        const items = await readApiResponse<Audit[]>(response)
        if (!controller.signal.aborted) setAudits(items)
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "Unable to load assessments.")
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setSaveError("")
    setFields({})
    setSuccess("")
    try {
      const response = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectName, description }),
      })
      const audit = await readApiResponse<Audit>(response)
      setAudits((items) => [audit, ...items])
      setProjectName("")
      setDescription("")
      setSuccess(`Assessment created for ${audit.projectName}.`)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save the assessment.")
      if (error instanceof ApiError) setFields(error.fields)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mt-12" aria-labelledby="assessments-heading">
      <h2 id="assessments-heading" className="mb-4 text-2xl font-bold">Project assessments</h2>
      <p className="mb-6">Create a project, open its checklist, and save your answers. This shared demo has no login; use fictional information.</p>
      <form onSubmit={handleSubmit} className="mb-8 space-y-4 rounded-lg border p-6" aria-busy={saving}>
        <h3 className="text-xl font-semibold">Create an assessment</h3>
        <div>
          <label htmlFor="project-name" className="mb-2 block">Project name</label>
          <input id="project-name" required minLength={2} maxLength={100} value={projectName} onChange={(event) => setProjectName(event.target.value)} className="w-full rounded border p-2" />
        </div>
        <div>
          <label htmlFor="description" className="mb-2 block">Description (optional)</label>
          <textarea id="description" maxLength={1000} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full rounded border p-2" />
        </div>
        <button type="submit" disabled={saving || loading || Boolean(loadError)} className="rounded border px-4 py-2 font-medium disabled:opacity-50">
          {saving ? "Saving…" : "Create assessment"}
        </button>
        {saveError && <div role="alert"><p>{saveError}</p>{Object.entries(fields).map(([field, message]) => <p key={field}>{field}: {message}</p>)}</div>}
        <p role="status">{success || (saving ? "Saving your assessment…" : "")}</p>
      </form>
      {loading ? <p role="status">Loading assessments…</p> : loadError ? (
        <div role="alert">
          <p>{loadError}</p>
          <button type="button" className="mt-3 underline" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
        </div>
      ) : audits.length === 0 ? <p>No assessments yet. Create your first one above.</p> : (
        <ul className="space-y-4">
          {audits.map((audit) => (
            <li key={audit.id} className="rounded-lg border p-6">
              <h3 className="text-xl font-semibold"><Link href={`/audits/${audit.id}`} className="underline">{audit.projectName}</Link></h3>
              <p className="mt-2 whitespace-pre-wrap">{audit.description || "No description provided."}</p>
              <p className="mt-3"><Link href={`/audits/${audit.id}`} className="underline">Open checklist and results</Link></p>
              <p className="mt-3 text-sm">Created <time dateTime={audit.createdAt}>{audit.createdAt.slice(0, 10)}</time></p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
