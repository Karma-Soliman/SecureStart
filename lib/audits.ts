import "server-only"
import { cache } from "react"
import { prisma } from "@/lib/prisma"
import { hasCode } from "@/lib/db-errors"
import type { Audit, AuditDetail, AuditInput, AuditUpdateInput } from "./audit-types"

// Only these public fields leave the data layer.
const auditSelect = {
  id: true, projectName: true, description: true,
  createdAt: true, updatedAt: true, revision: true,
} as const
const detailSelect = {
  ...auditSelect,
  responses: { select: { controlId: true, answer: true }, orderBy: { controlId: "asc" as const } },
} as const

function serialize<T extends { createdAt: Date; updatedAt: Date }>(row: T) {
  return { ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() }
}

export async function listAudits(): Promise<Audit[]> {
  const rows = await prisma.audit.findMany({ select: auditSelect, orderBy: [{ createdAt: "desc" }, { id: "asc" }] })
  return rows.map(serialize)
}

export const getAudit = cache(async (id: string): Promise<AuditDetail | undefined> => {
  const row = await prisma.audit.findUnique({ where: { id }, select: detailSelect })
  return row ? serialize(row) : undefined
})

export async function createAudit(input: AuditInput): Promise<Audit> {
  return prisma.$transaction(async (tx) => {
    const controls = await tx.securityControl.findMany({ select: { id: true } })
    const row = await tx.audit.create({
      data: {
        projectName: input.projectName,
        description: input.description,
        responses: { create: controls.map((control) => ({ controlId: control.id, answer: "UNSURE" as const })) },
      },
      select: auditSelect,
    })
    return serialize(row)
  })
}

export async function updateAudit(id: string, input: AuditUpdateInput): Promise<AuditDetail | undefined> {
  try {
    return await prisma.$transaction(async (tx) => {
      // Atomic increment: simultaneous saves do not lose revisions.
      await tx.audit.update({
        where: { id },
        data: { projectName: input.projectName, description: input.description, revision: { increment: 1 } },
      })
      for (const response of input.responses ?? []) {
        await tx.auditResponse.upsert({
          where: { auditId_controlId: { auditId: id, controlId: response.controlId } },
          create: { auditId: id, controlId: response.controlId, answer: response.answer },
          update: { answer: response.answer },
        })
      }
      const row = await tx.audit.findUniqueOrThrow({ where: { id }, select: detailSelect })
      return serialize(row)
    })
  } catch (error) {
    // Missing audit or missing related control. The whole transaction rolls back.
    if (hasCode(error, "P2025") || hasCode(error, "P2003")) return undefined
    throw error
  }
}

export async function deleteAudit(id: string): Promise<boolean> {
  const { count } = await prisma.audit.deleteMany({ where: { id } })
  return count === 1
}
