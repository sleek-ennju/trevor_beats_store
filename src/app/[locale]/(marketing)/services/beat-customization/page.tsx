import type { Metadata } from "next";
import Image from "@/components/ui/smart-image";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Music2,
  Sparkles,
} from "lucide-react";

import { Container } from "@/components/ui/container";

const WHATSAPP_PHONE = "2348104894869";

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

export default async function BeatCustomizationPage() {
  const t = await getTranslations("BeatCustomizationPage");

  const whatsappMessage = encodeURIComponent(t("whatsappMessage"));
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${whatsappMessage}`;

  const customizationItems = [
    t("customization.items.length"),
    t("customization.items.hooks"),
    t("customization.items.drums"),
    t("customization.items.tempo"),
    t("customization.items.vocals"),
    t("customization.items.vibe"),
  ];

  const steps = [
    {
      step: "01",
      title: t("process.steps.sendIdea.title"),
      text: t("process.steps.sendIdea.text"),
    },
    {
      step: "02",
      title: t("process.steps.discuss.title"),
      text: t("process.steps.discuss.text"),
    },
    {
      step: "03",
      title: t("process.steps.quote.title"),
      text: t("process.steps.quote.text"),
    },
    {
      step: "04",
      title: t("process.steps.production.title"),
      text: t("process.steps.production.text"),
    },
  ];

  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <Link
          href="/services"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToServices")}
        </Link>

        <section className="relative overflow-hidden rounded-3xl p-6 md:p-8 lg:p-10">
          <div className="absolute inset-0">
            <Image
              src="/essentials/service-customization.png"
              alt={t("hero.imageAlt")}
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
              {t("hero.eyebrow")}
            </p>

            <h1 className="font-heading text-3xl font-semibold text-white md:text-5xl">
              {t("hero.title")}
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/82 md:text-base">
              {t("hero.description")}
            </p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              <MessageCircle className="h-5 w-5" />
              {t("hero.cta")}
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
                {t("customization.title")}
              </h2>

              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {t("customization.description")}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {customizationItems.map((item) => (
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
                {t("process.title")}
              </h2>

              <div className="mt-6 space-y-4">
                {steps.map((item) => (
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
              {t("sidebar.title")}
            </h2>

            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {t("sidebar.description")}
            </p>

            <div className="mt-6 rounded-2xl border border-border bg-background/50 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {t("sidebar.pricingLabel")}
              </p>
              <p className="mt-2 text-2xl font-semibold text-primary">
                {t("sidebar.customQuote")}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t("sidebar.pricingDescription")}
              </p>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              <MessageCircle className="h-5 w-5" />
              {t("sidebar.cta")}
            </a>
          </aside>
        </section>
      </Container>
    </main>
  );
}