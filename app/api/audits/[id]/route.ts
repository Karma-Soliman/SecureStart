import { revalidatePath } from "next/cache"
import { apiError, apiFailure, readJson } from "@/lib/api"
import { deleteAudit, getAudit, updateAudit } from "@/lib/audits"
import { validAuditId, validateAudit } from "@/lib/audit-validation"

type Context = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params
  if (!validAuditId(id)) return apiError(400, "INVALID_ID", "Provide a valid assessment UUID.")
  try {
    const audit = await getAudit(id)
    if (!audit) return apiError(404, "NOT_FOUND", "Assessment not found.")
    return Response.json({ data: audit }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    return apiFailure(error)
  }
}

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params
  if (!validAuditId(id)) return apiError(400, "INVALID_ID", "Provide a valid assessment UUID.")
  const parsed = await readJson(request)
  if ("response" in parsed) return parsed.response
  const result = validateAudit(parsed.body, true)
  if (!result.ok) return apiError(422, "VALIDATION_ERROR", "Please correct the marked fields.", result.fields)
  try {
    const audit = await updateAudit(id, result.data)
    if (!audit) return apiError(404, "NOT_FOUND", "Assessment or security control not found.")
    revalidatePath("/")
    revalidatePath(`/audits/${id}`)
    return Response.json({ data: audit })
  } catch (error) {
    return apiFailure(error)
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params
  if (!validAuditId(id)) return apiError(400, "INVALID_ID", "Provide a valid assessment UUID.")
  try {
    if (!await deleteAudit(id)) return apiError(404, "NOT_FOUND", "Assessment not found.")
    revalidatePath("/")
    revalidatePath(`/audits/${id}`)
    return new Response(null, { status: 204 })
  } catch (error) {
    return apiFailure(error)
  }
}
