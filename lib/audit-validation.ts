import type { AuditUpdateInput, ResponseInput } from "@/lib/audit-types"

type Result = { ok: true; data: AuditUpdateInput } | { ok: false; fields: Record<string, string> }

export function validAuditId(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
}

export function validateAudit(body: unknown, allowResponses = false): Result {
  const fields: Record<string, string> = {}
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, fields: { body: "Provide a JSON object." } }
  }
  const input = body as Record<string, unknown>
  const projectName = typeof input.projectName === "string" ? input.projectName.trim() : ""
  const description = typeof input.description === "string" ? input.description.trim() : ""
  if (typeof input.projectName !== "string" || projectName.length < 2 || projectName.length > 100) {
    fields.projectName = "Use a project name of 2–100 characters."
  }
  if (typeof input.description !== "string" || description.length > 1000) {
    fields.description = "Provide a description of at most 1,000 characters (empty is allowed)."
  }
  const allowed = allowResponses ? ["projectName", "description", "responses"] : ["projectName", "description"]
  for (const key of Object.keys(input)) {
    if (!allowed.includes(key)) fields[key] = "Unexpected field."
  }
  let responses: ResponseInput[] | undefined
  if (allowResponses && input.responses !== undefined) {
    if (!Array.isArray(input.responses) || input.responses.length > 100) {
      fields.responses = "Provide an array of at most 100 answers."
    } else {
      responses = []
      const seen = new Set<string>()
      input.responses.forEach((value: unknown, index: number) => {
        if (typeof value !== "object" || value === null || Array.isArray(value)) {
          fields[`responses.${index}`] = "Provide a controlId and an answer."
          return
        }
        const item = value as Record<string, unknown>
        if (typeof item.controlId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(item.controlId) || seen.has(item.controlId)) {
          fields[`responses.${index}.controlId`] = "Provide a valid, non-duplicate control ID."
        }
        if (!["YES", "NO", "UNSURE"].includes(item.answer as string)) {
          fields[`responses.${index}.answer`] = "Choose YES, NO, or UNSURE."
        }
        if (Object.keys(item).some((key) => !["controlId", "answer"].includes(key))) {
          fields[`responses.${index}`] = "Only controlId and answer are allowed."
        }
        if (typeof item.controlId === "string") seen.add(item.controlId)
        responses!.push(item as ResponseInput)
      })
    }
  }
  if (Object.keys(fields).length) return { ok: false, fields }
  return { ok: true, data: { projectName, description, ...(responses ? { responses } : {}) } }
}
