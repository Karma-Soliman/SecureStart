import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getAudit } from "@/lib/audits"
import { getControls } from "@/lib/controls"
import { validAuditId } from "@/lib/audit-validation"
import AuditEditor from "@/components/AuditEditor"

type Props = { params: Promise<{ id: string }> }

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  if (!validAuditId(id)) notFound()
  const audit = await getAudit(id)
  if (!audit) notFound()
  return { title: `${audit.projectName} | SecureStart`, robots: { index: false, follow: false } }
}

export default async function AuditPage({ params }: Props) {
  const { id } = await params
  if (!validAuditId(id)) notFound()
  const audit = await getAudit(id)
  if (!audit) notFound()
  const controls = await getControls()
  return (
    <main className="page-shell">
      <Link href="/" className="back-link">Back to assessments</Link>
      <div className="page-heading"><p className="eyebrow">Project review</p><h1>{audit.projectName}</h1><p>A little reflection goes a long way. Review the essentials, save your answers, and choose your next steps.</p></div>
      <AuditEditor id={id} controls={controls} />
    </main>
  )
}
