export default function DashboardLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
      <div className="mt-3 h-4 w-full max-w-md animate-pulse rounded bg-muted" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-border bg-card"
          />
        ))}
      </div>
      <div className="mt-6 h-64 animate-pulse rounded-2xl border border-border bg-card" />
    </main>
  )
}
