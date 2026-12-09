import "server-only"
import { Prisma } from "@/generated/prisma/client"

export function hasCode(error: unknown, code: "P2025" | "P2003" | "P2002") {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
}
