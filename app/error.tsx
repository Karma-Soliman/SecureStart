"use client"

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-4 text-3xl font-bold">Unable to load this page</h1>
      <p className="mb-4">Please try again in a moment.</p>
      <button type="button" onClick={() => retry()} className="underline">Try again</button>
    </main>
  )
}
