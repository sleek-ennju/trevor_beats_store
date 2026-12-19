import Image from "@/components/ui/smart-image";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { getHomepageBeats } from "@/lib/api/beats-api";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { DesktopHeroPlayer } from "./desktop-hero-player";
import { HeroListenButton } from "./hero-listen-button";

export async function HeroSection() {
  const t = await getTranslations("HomeHero");
  const beats = await getHomepageBeats().catch(() => []);
  const latestBeat = beats[0] ?? null;

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden border-b border-border"
    >
      <div className="absolute inset-0">
        <Image
          src="/essentials/hero-studio-bg.jpg"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          decoding="sync"
          className="object-cover"
          sizes="100vw"
        />
      </div>

      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.74)_0%,rgba(0,0,0,0.42)_45%,rgba(0,0,0,0.58)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.20)_0%,rgba(0,0,0,0.36)_55%,rgba(0,0,0,0.56)_100%)]" />
      <div
        aria-hidden="true"
        className="absolute left-[8%] top-[36%] h-48 w-48 rounded-full bg-primary/10 blur-3xl"
      />

      <Container size="wide" className="relative z-10">
        <div className="grid min-h-[calc(100svh-4.9rem)] items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div className="mx-auto flex max-w-160 flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
            <h1
              id="hero-heading"
              className="heading-hero max-w-[18ch] text-white"
            >
              {t("title")}
            </h1>

            <p className="mt-5 max-w-120 text-body-md text-white/82">
              {t("description")}
            </p>

            <div className="mt-5 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/beats">
                <Button size="lg" className="min-w-44">
                  {t("browseBeats")}
                </Button>
              </Link>

              <HeroListenButton beat={latestBeat} label={t("listenToBeats")} />
            </div>
          </div>

          <DesktopHeroPlayer beat={latestBeat} />
        </div>
      </Container>
    </section>
  );
}
