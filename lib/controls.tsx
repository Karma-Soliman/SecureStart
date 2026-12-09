import "server-only"
import { cache } from "react"
import { prisma } from "@/lib/prisma"

export type SecurityControl = {
  id: string
  slug: string
  title: string
  category: string
  description: string
  recommendation: string
}

const select = {
  id: true, slug: true, title: true, category: true,
  description: true, recommendation: true,
} as const

export async function getControls(): Promise<SecurityControl[]> {
  return prisma.securityControl.findMany({ select, orderBy: { title: "asc" } })
}

export const getControl = cache(async (slug: string): Promise<SecurityControl | undefined> => {
  return (await prisma.securityControl.findUnique({ where: { slug }, select })) ?? undefined
})
