"use client"

import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { Answer, AuditDetail } from "@/lib/audit-types"
import type { SecurityControl } from "@/lib/controls"
import { ApiError, readApiResponse } from "@/lib/client-api"

export default function AuditEditor({ id, controls }: { id: string; controls: SecurityControl[] }) {
  const router = useRouter()
  const [audit, setAudit] = useState<AuditDetail | null>(null)
  const [projectName, setProjectName] = useState("")
  const [description, setDescription] = useState("")
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [fields, setFields] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(false)

  function acceptAudit(item: AuditDetail) {
    setAudit(item)
    setProjectName(item.projectName)
    setDescription(item.description)
    setAnswers(Object.fromEntries(item.responses.map((response) => [response.controlId, response.answer])))
  }

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setLoading(true)
      setLoadError("")
      try {
        const response = await fetch(`/api/audits/${id}`, { cache: "no-store", signal: controller.signal })
        const item = await readApiResponse<AuditDetail>(response)
        if (!controller.signal.aborted) acceptAudit(item)
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : "Unable to load assessment.")
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [id, attempt])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    setFields({})
    setSuccess("")
    try {
      const response = await fetch(`/api/audits/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName, description,
          responses: controls.map((control) => ({ controlId: control.id, answer: answers[control.id] ?? "UNSURE" })),
        }),
      })
      acceptAudit(await readApiResponse<AuditDetail>(response))
      setSuccess("Assessment saved. Your results reflect your saved answers.")
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save assessment.")
      if (error instanceof ApiError) setFields(error.fields)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    setBusy(true)
    setError("")
    setSuccess("")
    try {
      const response = await fetch(`/api/audits/${id}`, { method: "DELETE" })
      if (!response.ok) await readApiResponse(response)
      router.push("/")
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to delete assessment.")
      setBusy(false)
    }
  }

  if (loading) return <p role="status">Loading assessment…</p>
  if (loadError) return (
    <div role="alert">
      <p>{loadError}</p>
      <button type="button" className="mt-3 underline" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
    </div>
  )
  if (!audit) return <p>No assessment found.</p>

  const savedAnswers = new Map(audit.responses.map((response) => [response.controlId, response.answer]))
  const yesCount = controls.filter((control) => savedAnswers.get(control.id) === "YES").length
  const followUp = controls.filter((control) => savedAnswers.get(control.id) !== "YES")
  const score = controls.length ? Math.round(100 * yesCount / controls.length) : 0

  return (
    <div className="assessment-editor">
      <form onSubmit={save} aria-busy={busy} className="editor-form">
        <fieldset disabled={busy} className="project-fields">
          <legend className="mb-4 text-xl font-semibold">Project information</legend>
          <div>
            <label htmlFor="edit-project-name" className="mb-2 block">Project name</label>
            <input id="edit-project-name" required minLength={2} maxLength={100} value={projectName} onChange={(event) => setProjectName(event.target.value)} aria-invalid={Boolean(fields.projectName)} aria-describedby={fields.projectName ? "name-error" : undefined} className="w-full rounded border p-2" />
            {fields.projectName && <p id="name-error">{fields.projectName}</p>}
          </div>
          <div>
            <label htmlFor="edit-description" className="mb-2 block">Description</label>
            <textarea id="edit-description" maxLength={1000} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} aria-invalid={Boolean(fields.description)} aria-describedby={fields.description ? "description-error" : undefined} className="w-full rounded border p-2" />
            {fields.description && <p id="description-error">{fields.description}</p>}
          </div>
        </fieldset>
        <fieldset disabled={busy} className="checklist-fields">
          <legend className="mb-4 text-xl font-semibold">Security checklist</legend>
          <p>For each practice, choose Yes, No, or Unsure. Save to update your results.</p>
          {controls.length === 0 && <p>No security controls are available yet.</p>}
          {controls.map((control) => (
            <div key={control.id} className="checklist-card">
              <label htmlFor={`answer-${control.id}`} className="block font-semibold">{control.title}</label>
              <p className="my-2">{control.description}</p>
              <select id={`answer-${control.id}`} value={answers[control.id] ?? "UNSURE"} onChange={(event) => setAnswers((previous) => ({ ...previous, [control.id]: event.target.value as Answer }))} data-answer={answers[control.id] ?? "UNSURE"}>
                <option value="UNSURE">Unsure</option>
                <option value="YES">Yes</option>
                <option value="NO">No</option>
              </select>
              <Link href={`/controls/${control.slug}`} className="underline">Read the guide</Link>
            </div>
          ))}
        </fieldset>
        <button type="submit" disabled={busy} className="button--full">{busy ? "Working…" : "Save assessment"}</button>
      </form>
      <aside className="assessment-summary" aria-label="Saved results and assessment actions">
        {error && <div role="alert" className="mt-4"><p>{error}</p>{Object.entries(fields).filter(([key]) => !["projectName", "description"].includes(key)).map(([key, message]) => <p key={key}>{key}: {message}</p>)}</div>}
        <p role="status" className="feedback">{success || (busy ? "Processing your request…" : "")}</p>

        <section aria-labelledby="results-heading" className="results-panel">
          <p className="eyebrow">Your progress</p><h2 id="results-heading">Saved results</h2>
          <strong className="score-number">{score}%</strong><p className="muted">{yesCount} of {controls.length} practices marked Yes</p><progress value={yesCount} max={controls.length || 1} aria-label="Saved practices marked Yes" />
          <p className="results-note">This is a self-reported checklist score, not proof that a website is secure.</p>
          <p className="results-note mt-2">Saved revisions: {audit.revision}</p>
          <h3 className="mt-6 text-lg font-semibold">Recommended follow-up</h3>
          {followUp.length === 0 ? <p className="results-note">All available practices are marked Yes.</p> : (
            <ul className="follow-up-list">
              {followUp.map((control) => (
                <li key={control.id}>
                  <p className="font-semibold">{control.title} — {savedAnswers.get(control.id) === "NO" ? "No" : "Unsure"}</p>
                  <p>{control.recommendation}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
        {confirmDelete ? (
          <div className="delete-confirmation">
            <p>Delete this assessment and all its answers?</p>
            <button type="button" disabled={busy} onClick={remove} className="danger-button">Confirm deletion</button>
            <button type="button" disabled={busy} onClick={() => setConfirmDelete(false)} className="underline">Cancel</button>
          </div>
        ) : <button type="button" disabled={busy} onClick={() => setConfirmDelete(true)} className="danger-button">Delete assessment</button>}
      </aside>
    </div>
  )
}
