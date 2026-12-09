export type Answer = "YES" | "NO" | "UNSURE"

export type Audit = {
  id: string
  projectName: string
  description: string
  createdAt: string
  updatedAt: string
  revision: number
}

export type AuditInput = Pick<Audit, "projectName" | "description">
export type ResponseInput = { controlId: string; answer: Answer }
export type AuditUpdateInput = AuditInput & { responses?: ResponseInput[] }
export type AuditDetail = Audit & { responses: ResponseInput[] }
