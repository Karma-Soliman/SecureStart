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
    <section id="assessments" className="workspace" aria-labelledby="assessments-heading">
      <div className="section-heading">
        <div><p className="eyebrow">Your workspace</p><h2 id="assessments-heading">Project assessments</h2></div>
        {!loading && !loadError && <span className="count-badge">{audits.length} {audits.length === 1 ? "project" : "projects"}</span>}
      </div>
      <div className="workspace-grid">
        <form onSubmit={handleSubmit} className="create-panel" aria-busy={saving}>
          <div><h3>Create an assessment</h3><p className="muted">Give your next security review a home.</p></div>
          <div className="form-field">
            <label htmlFor="project-name">Project name</label>
            <input id="project-name" required minLength={2} maxLength={100} placeholder="e.g. Demo Bookshop" value={projectName} onChange={(event) => setProjectName(event.target.value)} aria-invalid={Boolean(fields.projectName)} />
          </div>
          <div className="form-field">
            <label htmlFor="description">Description <span>(optional)</span></label>
            <textarea id="description" maxLength={1000} rows={3} placeholder="A little context about your project…" value={description} onChange={(event) => setDescription(event.target.value)} aria-invalid={Boolean(fields.description)} />
          </div>
          <button type="submit" disabled={saving || loading || Boolean(loadError)} className="button--full">
            {saving ? "Creating…" : "Create assessment"}
          </button>
          {saveError && <div role="alert"><p>{saveError}</p>{Object.entries(fields).map(([field, message]) => <p key={field}>{field}: {message}</p>)}</div>}
          <p role="status" className="feedback">{success || (saving ? "Saving your assessment…" : "")}</p>
          <p className="form-note">This is a shared workspace without login. Please use fictional project information.</p>
        </form>
        <div aria-label="Saved assessments">
          {loading ? <p role="status" className="loading-state">Loading your assessments…</p> : loadError ? (
            <div role="alert">
              <p>{loadError}</p>
              <button type="button" className="mt-3" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
            </div>
          ) : audits.length === 0 ? (
            <div className="empty-state"><h3>A fresh start</h3><p>No assessments yet. Create your first project to start reviewing its security practices.</p></div>
          ) : (
            <ul className="assessment-list">
              {audits.map((audit) => (
                <li key={audit.id} className="assessment-card">
                  <div className="assessment-card-top"><span className="project-avatar" aria-hidden="true">{audit.projectName.slice(0, 1).toUpperCase()}</span><h3><Link href={`/audits/${audit.id}`}>{audit.projectName}</Link></h3></div>
                  <p className="assessment-description">{audit.description || "Ready for a closer look. Open the checklist to review this project."}</p>
                  <div className="assessment-card-footer"><Link href={`/audits/${audit.id}`} className="text-link">Open checklist</Link><time dateTime={audit.createdAt}>Created {audit.createdAt.slice(0, 10)}</time></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
