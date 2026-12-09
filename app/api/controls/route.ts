import { getControls } from "@/lib/controls"
import { apiError, apiFailure } from "@/lib/api"

export async function GET(request: Request) {
  try {
    const controls = await getControls()
    const category = new URL(request.url).searchParams.get("category")
    if (category !== null && !controls.some((item) => item.category === category)) {
      return apiError(400, "INVALID_CATEGORY", "Choose a valid security category.")
    }
    return Response.json({ data: category ? controls.filter((item) => item.category === category) : controls })
  } catch (error) {
    return apiFailure(error)
  }
}
