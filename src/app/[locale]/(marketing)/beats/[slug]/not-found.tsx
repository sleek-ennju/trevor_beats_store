import { Link } from "@/i18n/navigation";
import { Music2, Search } from "lucide-react";

export default function BeatNotFound() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16 md:px-6 md:py-24">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card/80 px-6 py-20 text-center md:px-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.10),transparent_45%)]" />
        <div className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

        <div className="relative mx-auto flex max-w-xl flex-col items-center">
          <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_rgba(34,197,94,0.14)]">
            <Music2 className="h-7 w-7" />
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Beat not found
          </p>

          <h1 className="font-heading text-2xl font-semibold text-foreground md:text-4xl">
            This beat may have been moved or removed
          </h1>

          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base">
            The beat you&apos;re looking for is no longer available, or the link
            may be incorrect. Browse the store to find a similar sound.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/beats"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all duration-200 hover:bg-primary-hover active:scale-95"
            >
              <Search className="h-4 w-4" />
              Browse Beats
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3 font-semibold text-foreground transition-all duration-200 hover:bg-muted active:scale-95"
            >
              Back Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
