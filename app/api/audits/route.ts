import { apiError } from "@/lib/api"
import { createAudit, listAudits } from "@/lib/audits"

export const runtime = "nodejs"

export async function GET() {
  try {
    return Response.json({ data: await listAudits() }, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load assessments.")
  }
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return apiError(400, "INVALID_JSON", "Send a JSON body with Content-Type application/json.")
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiError(400, "INVALID_JSON", "The request body must be valid JSON.")
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return apiError(422, "VALIDATION_ERROR", "Provide a project name and description.")
  }

  const input = body as Record<string, unknown>
  if (
    Object.keys(input).some((key) => !["projectName", "description"].includes(key)) ||
    typeof input.projectName !== "string" ||
    input.projectName.trim().length < 2 ||
    input.projectName.trim().length > 100 ||
    typeof input.description !== "string" ||
    input.description.trim().length > 1000
  ) {
    return apiError(422, "VALIDATION_ERROR", "Use a project name of 2–100 characters and a description of at most 1,000 characters. Extra fields are not accepted.")
  }

  try {
    const audit = await createAudit({
      projectName: input.projectName.trim(),
      description: input.description.trim(),
    })
    return Response.json({ data: audit }, { status: 201 })
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to save the assessment.")
  }
}
