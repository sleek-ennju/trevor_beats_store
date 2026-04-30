import { Container } from "@/components/ui/container";

export default function BeatsStoreLoading() {
  return (
    <Container size="wide" className="py-10">
      <div className="h-36 animate-pulse rounded-3xl bg-card md:h-40" />

      <div className="mt-6 h-14 animate-pulse rounded-xl bg-card" />

      <div className="mt-5 flex flex-wrap gap-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-8 w-24 animate-pulse rounded-lg bg-card"
          />
        ))}
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-(--radius-4) border border-border bg-card/80"
          >
            <div className="aspect-[1.06/1] animate-pulse bg-muted" />

            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              <div className="h-9 w-full animate-pulse rounded-(--radius-3) bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}