export async function readApiResponse<T>(response: Response): Promise<T> {
  const body = await response.json()
  if (!response.ok) {
    throw new Error(body.error?.message ?? "The request failed. Please try again.")
  }
  return body.data as T
}
