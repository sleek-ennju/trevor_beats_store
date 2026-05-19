import { Container } from "@/components/ui/container";

export default function BeatsStoreLoading() {
  return (
    <Container size="wide" className="py-8 md:py-10">
      <div className="space-y-10">
        <section>
          <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="h-3 w-24 animate-pulse rounded-full bg-primary/20" />

              <div className="mt-4 h-10 w-64 animate-pulse rounded-2xl bg-muted" />

              <div className="mt-4 h-4 w-80 animate-pulse rounded bg-muted" />
            </div>

            <div className="h-10 w-24 animate-pulse rounded-full bg-muted" />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-(--radius-4) border border-border bg-card/70"
              >
                <div className="aspect-square animate-pulse bg-muted/70" />

                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="h-4 w-36 animate-pulse rounded bg-muted" />

                      <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                    </div>

                    <div className="h-4 w-14 animate-pulse rounded bg-muted" />
                  </div>

                  <div className="mt-2 h-11 w-full animate-pulse rounded-xl bg-muted/80" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Container>
  );
}