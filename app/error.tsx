"use client"

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="page-shell">
      <h1 className="mb-4 text-3xl font-bold">Unable to load this page</h1>
      <p className="mb-4">Please try again in a moment.</p>
      <button type="button" onClick={() => retry()} className="underline">Try again</button>
    </main>
  )
}
