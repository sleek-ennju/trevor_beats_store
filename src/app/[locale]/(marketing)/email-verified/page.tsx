import { Link } from "@/i18n/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Headphones,
  Music2,
  ShieldCheck,
} from "lucide-react";

export default function EmailVerifiedPage() {
  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.14),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.08),transparent_35%)]" />

      <section className="relative mx-auto flex min-h-[75svh] w-full max-w-4xl items-center justify-center px-4 py-16">
        <div className="w-full overflow-hidden rounded-4xl border border-border bg-card/85 p-6 text-center shadow-sm backdrop-blur-xl md:p-10">
          <div className="mx-auto inline-flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/25 bg-primary/10 text-primary shadow-[0_0_40px_rgba(34,197,94,0.16)]">
            <CheckCircle2 className="h-10 w-10" />
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Email Verified
          </p>

          <h1 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-semibold leading-tight text-foreground md:text-5xl">
            Your Trevor Beats account is ready.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            Your email has been verified successfully. You can now explore the
            beat store, preview tracks, license your favorite beats, and manage
            your purchases from your dashboard.
          </p>

          <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
            <InfoPill
              icon={ShieldCheck}
              title="Secure Account"
              description="Your account verification is complete."
            />

            <InfoPill
              icon={Music2}
              title="Explore Beats"
              description="Find instrumentals that match your sound."
            />

            <InfoPill
              icon={BadgeCheck}
              title="Instant Licenses"
              description="Download licensed files after purchase."
            />
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/beats"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Browse Beat Store
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background px-6 py-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              Go to Dashboard
              <Headphones className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function InfoPill({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-3xl border border-border bg-background/70 p-4 text-left">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>

      <h2 className="mt-4 font-heading text-sm font-semibold text-foreground">
        {title}
      </h2>

      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </article>
  );
}