import "server-only"
import { hasCode } from "@/lib/db-errors"

export function apiError(status: number, code: string, message: string, fields: Record<string, string> = {}) {
  return Response.json({ error: { code, message, fields } }, { status })
}

export function apiFailure(error: unknown) {
  if (hasCode(error, "P2002")) {
    return apiError(409, "CONFLICT", "A record with that unique value already exists.")
  }
  return apiError(500, "INTERNAL_ERROR", "Unable to complete the request. Please try again.")
}

export async function readJson(request: Request): Promise<{ body: unknown } | { response: Response }> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return { response: apiError(400, "INVALID_JSON", "Send a JSON body with Content-Type application/json.") }
  }
  try {
    return { body: await request.json() }
  } catch {
    return { response: apiError(400, "INVALID_JSON", "The request body must be valid JSON.") }
  }
}
