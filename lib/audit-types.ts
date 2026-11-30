export type Audit = {
  id: string
  projectName: string
  description: string
  createdAt: string
}

export type AuditInput = Pick<Audit, "projectName" | "description">
