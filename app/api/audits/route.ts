import { revalidatePath } from "next/cache"
import { apiError, apiFailure, readJson } from "@/lib/api"
import { createAudit, listAudits } from "@/lib/audits"
import { validateAudit } from "@/lib/audit-validation"

export const runtime = "nodejs"

export async function GET() {
  try {
    return Response.json({ data: await listAudits() }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    return apiFailure(error)
  }
}

export async function POST(request: Request) {
  const parsed = await readJson(request)
  if ("response" in parsed) return parsed.response
  const result = validateAudit(parsed.body)
  if (!result.ok) return apiError(422, "VALIDATION_ERROR", "Please correct the marked fields.", result.fields)
  try {
    const audit = await createAudit(result.data)
    revalidatePath("/")
    return Response.json({ data: audit }, { status: 201, headers: { Location: `/api/audits/${audit.id}` } })
  } catch (error) {
    return apiFailure(error)
  }
}
