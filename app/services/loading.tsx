export default function ServicesLoading() {
  return (
    <main className="flex-1 bg-background" aria-busy="true" aria-live="polite">
      <section className="border-b border-border/70 bg-brand-soft/25">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="h-3 w-36 animate-pulse rounded bg-muted" />
          <div className="mt-4 h-10 w-full max-w-xl animate-pulse rounded-lg bg-muted" />
          <div className="mt-3 h-5 w-full max-w-2xl animate-pulse rounded bg-muted" />
        </div>
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-28 animate-pulse rounded-2xl bg-muted" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border"
            >
              <div className="aspect-[16/10] animate-pulse bg-muted" />
              <div className="grid gap-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-9 animate-pulse rounded-lg bg-muted" />
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">Loading wedding services…</span>
      </section>
    </main>
  )
}
