import type { Metadata } from "next"
import Link from "next/link"
import AuditsDashboard from "@/components/AuditsDashboard"
import ShieldIcon from "@/components/ShieldIcon"

export const metadata: Metadata = {
  title: "SecureStart | Web Security Self-Assessment",
  description: "Explore essential web security practices and learn how to improve your projects.",
}

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="hero" aria-labelledby="hero-heading">
        <div>
          <p className="eyebrow">Security, one practice at a time</p>
          <h1 id="hero-heading">Build better habits.<br /><span>Start more secure.</span></h1>
          <p className="hero-description">A clearer view of your project’s security. Review essential practices, track what needs attention, and keep improving.</p>
          <div className="hero-actions">
            <Link href="#assessments" className="button button--light">Start an assessment</Link>
            <Link href="/controls" className="button button--outline">Explore the library</Link>
          </div>
        </div>
        <div className="workflow">
          <span className="workflow-icon"><ShieldIcon /></span>
          <h2>A small review. A stronger foundation.</h2>
          <ul>
            <li><span className="step-mark" aria-hidden="true">✓</span><div><strong>Understand the essentials</strong><p>Clear guides to practical security habits.</p></div></li>
            <li><span className="step-mark" aria-hidden="true">✓</span><div><strong>Review your project</strong><p>A simple checklist, at your own pace.</p></div></li>
            <li><span className="step-mark" aria-hidden="true">✓</span><div><strong>Know what to improve</strong><p>Save your answers and find your next steps.</p></div></li>
          </ul>
        </div>
      </section>
      <AuditsDashboard />
    </main>
  )
}
