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
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link href="/" className="underline">Back to assessments</Link>
      <h1 className="mb-4 mt-6 text-3xl font-bold">{audit.projectName}</h1>
      <p className="mb-8">Review your project, save checklist answers, and follow up on missing practices.</p>
      <AuditEditor id={id} controls={controls} />
    </main>
  )
}
