import { Container } from "@/components/ui/container";

export default function BeatDetailsLoading() {
  return (
    <Container size="wide" className="py-10 pb-32">
      <div className="space-y-4 md:space-y-5">
        <div className="rounded-(--radius-4) border border-border bg-card/80 p-4 md:p-5">
          <div className="flex gap-4">
            <div className="h-24 w-24 shrink-0 animate-pulse rounded-(--radius-3) bg-muted" />

            <div className="flex-1 space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
              <div className="flex gap-4">
                <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
                <div className="h-5 w-16 animate-pulse rounded bg-muted" />
                <div className="h-5 w-8 animate-pulse rounded bg-muted" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.6fr_0.8fr] lg:items-start">
          <div className="space-y-4">
            <div className="rounded-(--radius-4) border border-border bg-card/80">
              <div className="border-b border-border px-5 py-4">
                <div className="h-7 w-52 animate-pulse rounded bg-muted" />
              </div>

              <div className="space-y-8 px-5 py-5">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between gap-4 rounded-(--radius-3) px-4 py-4"
                  >
                    <div className="flex-1 space-y-3">
                      <div className="h-6 w-44 animate-pulse rounded bg-muted" />
                      <div className="h-6 w-20 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                    </div>

                    <div className="h-12 w-12 animate-pulse rounded-xl bg-muted" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-(--radius-4) border border-border bg-card/80">
              <div className="border-b border-border px-5 py-4">
                <div className="h-7 w-44 animate-pulse rounded bg-muted" />
              </div>

              <div className="grid grid-cols-2 gap-4 px-4 py-5 md:grid-cols-4 md:px-5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-(--radius-4) border border-border bg-card/80"
                  >
                    <div className="aspect-[1.06/1] animate-pulse bg-muted" />
                    <div className="space-y-3 p-4">
                      <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                      <div className="h-9 w-full animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-(--radius-4) border border-border bg-card/80">
              <div className="border-b border-border px-5 py-4">
                <div className="h-7 w-32 animate-pulse rounded bg-muted" />
              </div>

              <div className="px-5 py-5">
                <div className="flex min-h-44 flex-col items-center justify-center">
                  <div className="h-12 w-12 animate-pulse rounded-full bg-muted" />
                  <div className="mt-4 h-5 w-36 animate-pulse rounded bg-muted" />
                  <div className="mt-3 h-4 w-56 animate-pulse rounded bg-muted" />
                </div>
              </div>
            </div>

            <div className="rounded-(--radius-4) border border-border bg-card/80">
              <div className="border-b border-border px-5 py-4">
                <div className="h-7 w-40 animate-pulse rounded bg-muted" />
              </div>

              <div className="space-y-5 px-5 py-5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index}>
                    <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                    <div className="mt-2 h-6 w-32 animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}