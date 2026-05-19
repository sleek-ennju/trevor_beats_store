"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimatedStat } from "@/components/testimonials/animated-stat";
import { TestimonialCard } from "@/components/testimonials/testimonial-card";

const testimonials = [
  {
    quoteKey: "jayden.quote",
    nameKey: "jayden.name",
    roleKey: "jayden.role",
    imageSrc: "/essentials/testimonial-jayden.png",
  },
  {
    quoteKey: "michael.quote",
    nameKey: "michael.name",
    roleKey: "michael.role",
    imageSrc: "/essentials/testimonial-micheal.png",
  },
  {
    quoteKey: "amara.quote",
    nameKey: "amara.name",
    roleKey: "amara.role",
    imageSrc: "/essentials/testimonial-jayden.png",
  },
  {
    quoteKey: "daniel.quote",
    nameKey: "daniel.name",
    roleKey: "daniel.role",
    imageSrc: "/essentials/testimonial-micheal.png",
  },
  {
    quoteKey: "chioma.quote",
    nameKey: "chioma.name",
    roleKey: "chioma.role",
    imageSrc: "/essentials/testimonial-jayden.png",
  },
  {
    quoteKey: "marcus.quote",
    nameKey: "marcus.name",
    roleKey: "marcus.role",
    imageSrc: "/essentials/testimonial-micheal.png",
  },
  {
    quoteKey: "naomi.quote",
    nameKey: "naomi.name",
    roleKey: "naomi.role",
    imageSrc: "/essentials/testimonial-jayden.png",
  },
  {
    quoteKey: "khalid.quote",
    nameKey: "khalid.name",
    roleKey: "khalid.role",
    imageSrc: "/essentials/testimonial-micheal.png",
  },
] as const;

const CARD_HEIGHT = 168;
const GAP = 16;
const STEP = CARD_HEIGHT + GAP;

export function TrustedByIndustryProsSection() {
  const t = useTranslations("TrustedByIndustryPros");
  const reduceMotion = useReducedMotion();

  const loopTestimonials = useMemo(
    () => [...testimonials, ...testimonials],
    []
  );

  const finalY = -STEP * testimonials.length;

  return (
    <Section
      spacing="xl"
      ariaLabelledBy="trusted-by-industry-pros-heading"
      className="bg-background"
    >
      <Container size="wide">
        <div className="grid gap-10 xl:grid-cols-[0.92fr_1.08fr] xl:items-start">
          <div className="max-w-136">
            <h2
              id="trusted-by-industry-pros-heading"
              className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
            >
              {t("title")}
            </h2>

            <p className="mt-4 max-w-[32ch] text-body-md text-muted-foreground">
              {t("description")}
            </p>

            <div className="mt-10 grid grid-cols-2 gap-8 sm:max-w-md">
              <AnimatedStat
                value={400}
                suffix="+"
                label={t("premiumBeats")}
              />
              <AnimatedStat
                value={12}
                suffix="M+"
                label={t("totalStreams")}
              />
            </div>
          </div>

          <div className="relative overflow-hidden rounded-(--radius-4)">
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-linear-to-b from-background via-background/70 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-linear-to-t from-background via-background/70 to-transparent" />

            <div className="h-88 overflow-hidden rounded-(--radius-4)">
              {reduceMotion ? (
                <div className="space-y-4">
                  {testimonials.slice(0, 3).map((testimonial) => (
                    <TestimonialCard
                      key={testimonial.nameKey}
                      quote={t(testimonial.quoteKey)}
                      name={t(testimonial.nameKey)}
                      role={t(testimonial.roleKey)}
                      imageSrc={testimonial.imageSrc}
                    />
                  ))}
                </div>
              ) : (
                <motion.div
                  className="space-y-4 will-change-transform"
                  animate={{
                    y: [0, finalY],
                  }}
                  transition={{
                    duration: 34,
                    ease: "linear",
                    repeat: Infinity,
                    repeatType: "loop",
                  }}
                >
                  {loopTestimonials.map((testimonial, index) => (
                    <TestimonialCard
                      key={`${testimonial.nameKey}-${index}`}
                      quote={t(testimonial.quoteKey)}
                      name={t(testimonial.nameKey)}
                      role={t(testimonial.roleKey)}
                      imageSrc={testimonial.imageSrc}
                      className="min-h-42"
                    />
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}