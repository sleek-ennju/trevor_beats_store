import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Music2,
  Sparkles,
} from "lucide-react";

import { Container } from "@/components/ui/container";

const whatsappMessage = encodeURIComponent(
  "Hello Trevor Beats, I want to discuss an exclusive beat creation for my song/project.",
);

const whatsappUrl = `https://wa.me/2348104894869?text=${whatsappMessage}`;

export const metadata: Metadata = {
  title: "Beat Customization | Trevor Beats",
  description:
    "Request a custom beat tailored to your sound, song idea, genre, mood, and creative direction.",
  alternates: {
    canonical: "/services/beat-customization",
  },
  openGraph: {
    title: "Beat Customization | Trevor Beats",
    description:
      "Work directly with Trevor Beats to customize a beat around your unique sound and creative vision.",
    url: "/services/beat-customization",
    type: "website",
  },
};

export default function BeatCustomizationPage() {
  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <Link
          href="/services"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to services
        </Link>

        <section className="relative overflow-hidden rounded-3xl p-6 md:p-8 lg:p-10">
          <div className="absolute inset-0">
            <Image
              src="/essentials/service-customization.png"
              alt="Beat customization studio setup"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </div>

          <div className="absolute inset-0 bg-black/65" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(30,166,84,0.45)_0%,rgba(10,10,10,0.78)_46%,rgba(10,10,10,0.45)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(30,166,84,0.35),transparent_45%)]" />

          <div className="relative z-10 max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Custom Beat Service
            </p>

            <h1 className="font-heading text-3xl font-semibold text-white md:text-5xl">
              Beat Customization Built Around Your Sound
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/82 md:text-base">
              Need a beat adjusted, rebuilt, extended, or shaped around your
              song idea? Work directly with Trevor Beats to customize the sound
              until it fits your creative direction.
            </p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              <MessageCircle className="h-5 w-5" />
              Discuss on WhatsApp
            </a>
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-[1fr_420px]">
          <div className="space-y-6">
            <article className="rounded-3xl border border-border bg-card/80 p-6">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-6 w-6" />
              </div>

              <h2 className="font-heading text-2xl font-semibold text-foreground">
                What can be customized?
              </h2>

              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Beat customization is perfect when you already like a sound but
                need it adjusted to match your voice, song structure, brand, or
                performance style.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  "Extend or shorten beat length",
                  "Add hooks, drops, or bridges",
                  "Change drums, melodies, or instruments",
                  "Adjust tempo or key direction",
                  "Create space for vocals",
                  "Build a similar vibe from scratch",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-border bg-background/50 p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <p className="text-sm leading-6 text-muted-foreground">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-3xl border border-border bg-card/80 p-6">
              <h2 className="font-heading text-2xl font-semibold text-foreground">
                How it works
              </h2>

              <div className="mt-6 space-y-4">
                {[
                  {
                    step: "01",
                    title: "Send your idea",
                    text: "Message Trevor with your song idea, reference track, genre, mood, or beat link.",
                  },
                  {
                    step: "02",
                    title: "Discuss the direction",
                    text: "Trevor reviews what you need and confirms what can be adjusted or created.",
                  },
                  {
                    step: "03",
                    title: "Get a custom quote",
                    text: "Because every customization is different, pricing is discussed based on the request.",
                  },
                  {
                    step: "04",
                    title: "Production begins",
                    text: "Once the direction is clear, Trevor starts shaping the beat around your sound.",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-4 rounded-2xl border border-border bg-background/50 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white">
                      {item.step}
                    </div>

                    <div>
                      <h3 className="font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <aside className="h-fit rounded-3xl border border-primary/20 bg-card/80 p-6 lg:sticky lg:top-28">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Music2 className="h-6 w-6" />
            </div>

            <h2 className="font-heading text-2xl font-semibold text-foreground">
              Start with a direct conversation
            </h2>

            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Beat customization is personal, so Trevor prefers to understand
              your sound first before giving a final quote.
            </p>

            <div className="mt-6 rounded-2xl border border-border bg-background/50 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Pricing
              </p>
              <p className="mt-2 text-2xl font-semibold text-primary">
                Custom Quote
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Final cost depends on the level of customization required.
              </p>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              <MessageCircle className="h-5 w-5" />
              Message Trevor Now
            </a>
          </aside>
        </section>
      </Container>
    </main>
  );
}
