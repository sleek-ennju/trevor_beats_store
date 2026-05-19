"use client";

import { useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { AlertTriangle, RefreshCcw } from "lucide-react";

export default function BeatDetailsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Beat details error:", error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16 md:px-6 md:py-24">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card/80 px-6 py-20 text-center md:px-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.10),transparent_45%)]" />
        <div className="relative mx-auto flex max-w-xl flex-col items-center">
          <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500">
            <AlertTriangle className="h-7 w-7" />
          </div>

          <h1 className="font-heading text-2xl font-semibold text-foreground md:text-4xl">
            Couldn&apos;t load this beat
          </h1>

          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base">
            Something went wrong while loading this beat. Try again or browse
            the beats store.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary-hover active:scale-95"
            >
              <RefreshCcw className="h-4 w-4" />
              Try Again
            </button>

            <Link
              href="/beats"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3 font-semibold text-foreground transition-all hover:bg-muted active:scale-95"
            >
              Browse Beats
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
