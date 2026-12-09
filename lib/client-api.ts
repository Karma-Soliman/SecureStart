export class ApiError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message)
    this.name = "ApiError"
  }
}

export async function readApiResponse<T>(response: Response): Promise<T> {
  const body = await response.json()
  if (!response.ok) {
    throw new ApiError(body.error?.message ?? "The request failed. Please try again.", body.error?.fields ?? {})
  }
  return body.data as T
}
