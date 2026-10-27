"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";
import { HeroPlayerCard } from "./hero-player-card";
import type { Beat } from "@/types/beat";
import { usePreviewPlayerStore } from "@/store/preview-player-store";

type HeroSectionClientProps = {
  latestBeat: Beat | null;
};

export function HeroSectionClient({ latestBeat }: HeroSectionClientProps) {
  const t = useTranslations("HomeHero");
  const reduceMotion = useReducedMotion();

  const toggleTrack = usePreviewPlayerStore((state) => state.toggleTrack);

  const handleListen = () => {
    if (!latestBeat) return;

    toggleTrack({
      id: latestBeat.id,
      slug: latestBeat.slug,
      title: latestBeat.title,
      producer: "Trevor Beats",
      artworkSrc: latestBeat.image,
      previewSrc: latestBeat.audioUrl,
    });
  };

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
          className="object-cover"
          sizes="100vw"
        />
      </div>

      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.74)_0%,rgba(0,0,0,0.42)_45%,rgba(0,0,0,0.58)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.20)_0%,rgba(0,0,0,0.36)_55%,rgba(0,0,0,0.56)_100%)]" />

      <motion.div
        aria-hidden="true"
        className="absolute left-[8%] top-[36%] h-48 w-48 rounded-full bg-primary/10 blur-3xl"
        animate={
          reduceMotion
            ? { opacity: 0.2 }
            : {
                opacity: [0.14, 0.24, 0.16],
                scale: [0.98, 1.06, 1],
              }
        }
        transition={{
          duration: 2.6,
          repeat: reduceMotion ? 0 : Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
      />

      <Container size="wide" className="relative z-10">
        <div className="grid min-h-[calc(100svh-4.9rem)] items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div className="mx-auto flex max-w-160 flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
            <motion.h1
              id="hero-heading"
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="heading-hero max-w-[18ch] text-white"
            >
              {t("title")}
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 max-w-120 text-body-md text-white/82"
            >
              {t("description")}
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.48,
                delay: 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
            >
              <Link href="/beats">
                <Button size="lg" className="min-w-44">
                  {t("browseBeats")}
                </Button>
              </Link>

              <Button
                type="button"
                variant="outline"
                size="lg"
                leftIcon={<Play className="h-4 w-4 fill-current" />}
                onClick={handleListen}
                disabled={!latestBeat}
                className={cn(
                  "min-w-44",
                  "border-white/20 bg-white/5 text-white hover:bg-white/10"
                )}
              >
                {t("listenToBeats")}
              </Button>
            </motion.div>
          </div>

          <div className="hidden items-center justify-end lg:flex">
            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : {
                      y: [0, -4, 0],
                    }
              }
              transition={{
                duration: 3.2,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              }}
            >
              <motion.div className="translate-x-2 lg:translate-x-4">
                <HeroPlayerCard beat={latestBeat} />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </Container>
    </section>
  );
}
