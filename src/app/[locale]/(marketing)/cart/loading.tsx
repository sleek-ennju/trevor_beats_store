export default function CartLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 lg:py-14">
      <div className="mb-8 h-9 w-24 animate-pulse rounded bg-muted" />

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <section className="space-y-7">
          <div className="h-16 animate-pulse rounded-xl bg-card" />

          <div className="space-y-0">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex gap-4 border-b border-border py-7 last:border-b-0"
              >
                <div className="h-20 w-20 shrink-0 animate-pulse rounded-lg bg-muted md:h-24 md:w-24" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                </div>

                <div className="flex shrink-0 flex-col items-end justify-between">
                  <div className="h-5 w-16 animate-pulse rounded bg-muted" />
                  <div className="h-5 w-5 animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="h-fit rounded-xl bg-card p-6 lg:sticky lg:top-28">
          <div className="flex items-center justify-between gap-4">
            <div className="h-6 w-36 animate-pulse rounded bg-muted" />
            <div className="h-11 w-28 animate-pulse rounded-xl bg-muted" />
          </div>

          <div className="mt-8 space-y-7">
            <div className="flex justify-between">
              <div className="h-5 w-24 animate-pulse rounded bg-muted" />
              <div className="h-5 w-16 animate-pulse rounded bg-muted" />
            </div>

            <div className="flex justify-between">
              <div>
                <div className="h-6 w-36 animate-pulse rounded bg-muted" />
                <div className="mt-5 h-5 w-28 animate-pulse rounded bg-muted" />
              </div>

              <div className="text-right">
                <div className="h-6 w-20 animate-pulse rounded bg-muted" />
                <div className="mt-5 h-4 w-28 animate-pulse rounded bg-muted" />
              </div>
            </div>

            <div className="mx-auto h-5 w-48 animate-pulse rounded bg-muted" />
            <div className="h-14 w-full animate-pulse rounded-xl bg-muted" />
            <div className="mx-auto h-10 w-72 max-w-full animate-pulse rounded bg-muted" />
          </div>
        </aside>
      </div>
    </main>
  );
}