import "server-only"

import { randomUUID } from "node:crypto"
import { readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import type { Audit, AuditInput } from "./audit-types"

const filePath = path.join(process.cwd(), "data", "audits.json")
let pendingWrite: Promise<unknown> = Promise.resolve()

// Select public fields explicitly rather than exposing storage records directly.
function publicAudit(audit: Audit): Audit {
  return {
    id: audit.id,
    projectName: audit.projectName,
    description: audit.description,
    createdAt: audit.createdAt,
  }
}

export async function listAudits(): Promise<Audit[]> {
  const records: Audit[] = JSON.parse(await readFile(filePath, "utf8"))
  return records.map(publicAudit)
}

export function createAudit(input: AuditInput): Promise<Audit> {
  // Serialize writes in this single-server demo to prevent lost updates.
  const operation = pendingWrite.then(async () => {
    const audits = await listAudits()
    const audit: Audit = {
      id: randomUUID(),
      projectName: input.projectName,
      description: input.description,
      createdAt: new Date().toISOString(),
    }
    const temporaryPath = `${filePath}.${randomUUID()}.tmp`
    await writeFile(temporaryPath, JSON.stringify([audit, ...audits], null, 2) + "\n")
    await rename(temporaryPath, filePath)
    return publicAudit(audit)
  })

  pendingWrite = operation.catch(() => undefined)
  return operation
}
