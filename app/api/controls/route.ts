import { controls } from "@/lib/controls"
import { apiError } from "@/lib/api"

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams
    const category = params.get("category")

    if (category !== null && !controls.some((item) => item.category === category)) {
      return apiError(400, "INVALID_CATEGORY", "Choose a valid security category.")
    }

    const matches = category
      ? controls.filter((item) => item.category === category)
      : controls

    return Response.json({ data: matches.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      category: item.category,
      description: item.description,
      recommendation: item.recommendation,
    })) })
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load security controls.")
  }
}
