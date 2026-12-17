export default function ServicesLoading() {
  return (
    <main className="flex-1 bg-background">
      <section className="border-b border-border/70 bg-brand-soft/25">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="h-3 w-36 animate-pulse rounded-full bg-muted" />
          <div className="mt-4 h-9 w-full max-w-md animate-pulse rounded-lg bg-muted" />
          <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-muted" />
        </div>
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="aspect-[16/10] animate-pulse bg-muted" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
