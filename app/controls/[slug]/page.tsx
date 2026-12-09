import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getControl, getControls } from "@/lib/controls"

type ControlPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const controls = await getControls()
  return controls.map((control) => ({
    slug: control.slug,
  }))
}

export async function generateMetadata({
  params,
}: ControlPageProps): Promise<Metadata> {
  const { slug } = await params
  const control = await getControl(slug)

  if (!control) {
    notFound()
  }

  return {
    title: `${control.title} | SecureStart`,
    description: control.description,
  }
}

export default async function ControlPage({ params }: ControlPageProps) {
  const { slug } = await params
  const control = await getControl(slug)

  if (!control) {
    notFound()
  }

  return (
    <main className="page-shell page-shell--narrow">
      <Link href="/controls" className="back-link">
        Back to security controls
      </Link>

      <article className="guide-card">
        <p className="category-badge">{control.category}</p>

        <h1>{control.title}</h1>

        <p className="guide-description">{control.description}</p>

        <section className="recommendation">
          <h2>Recommendation</h2>

          <p>{control.recommendation}</p>
        </section>
      </article>
    </main>
  )
}
