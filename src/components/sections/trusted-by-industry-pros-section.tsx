"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { AnimatedStat } from "@/components/testimonials/animated-stat";
import { TestimonialCard } from "@/components/testimonials/testimonial-card";

const testimonials = [
  {
    quote:
      "Trevor's beats are on another level. The quality is clean, and the vibe is exactly what I needed for my project.",
    name: "JAYDEN K.",
    role: "INDEPENDENT ARTIST",
    imageSrc: "/essentials/testimonial-jayden.png",
  },
  {
    quote:
      "I got my track mixed and mastered here, and it sounded industry-ready immediately. Definitely coming back.",
    name: "MICHAEL T.",
    role: "RECORDING ARTIST",
    imageSrc: "/essentials/testimonial-micheal.png",
  },
  {
    quote:
      "The delivery was fast, communication was smooth, and the final beat matched my vision better than I expected.",
    name: "AMARA S.",
    role: "AFRO-FUSION ARTIST",
    imageSrc: "/essentials/testimonial-jayden.png",
  },
  {
    quote:
      "The production quality feels premium. It gave my release a much more professional edge from the jump.",
    name: "DANIEL R.",
    role: "MUSIC CREATOR",
    imageSrc: "/essentials/testimonial-micheal.png",
  },
];

const CARD_HEIGHT = 168;
const GAP = 16;
const STEP = CARD_HEIGHT + GAP;

export function TrustedByIndustryProsSection() {
  const reduceMotion = useReducedMotion();

  const loopTestimonials = useMemo(
    () => [...testimonials, ...testimonials],
    []
  );

  return (
    <Section
      spacing="xl"
      ariaLabelledBy="trusted-by-industry-pros-heading"
      className="bg-background"
    >
      <Container size="wide">
        <div className="grid gap-10 xl:grid-cols-[0.92fr_1.08fr] xl:items-start">
          {/* Left */}
          <div className="max-w-136">
            <h2
              id="trusted-by-industry-pros-heading"
              className="font-heading text-2xl font-semibold text-foreground md:text-3xl"
            >
              Trusted by Industry Pros
            </h2>

            <p className="mt-4 max-w-[32ch] text-body-md text-muted-foreground">
              Join the community of 4,000+ artists creating their future with Trevor Beats.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-8 sm:max-w-md">
              <AnimatedStat value={400} suffix="+" label="PREMIUM BEATS" />
              <AnimatedStat value={12} suffix="M+" label="TOTAL STREAMS" />
            </div>
          </div>

          {/* Right */}
          <div className="relative overflow-hidden rounded-(--radius-4)">
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-linear-to-b from-background to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-linear-to-t from-background to-transparent" />

            <div className="h-88 overflow-hidden">
              {reduceMotion ? (
                <div className="space-y-4">
                  {testimonials.slice(0, 2).map((testimonial) => (
                    <TestimonialCard
                      key={testimonial.name}
                      quote={testimonial.quote}
                      name={testimonial.name}
                      role={testimonial.role}
                      imageSrc={testimonial.imageSrc}
                    />
                  ))}
                </div>
              ) : (
                <motion.div
                  className="space-y-4"
                  animate={{
                    y: [0, -STEP, -STEP * 2, -STEP * 3, -STEP * 4],
                  }}
                  transition={{
                    duration: 16,
                    ease: "easeInOut",
                    repeat: Infinity,
                    repeatType: "loop",
                    times: [0, 0.22, 0.44, 0.66, 1],
                  }}
                >
                  {loopTestimonials.map((testimonial, index) => (
                    <TestimonialCard
                      key={`${testimonial.name}-${index}`}
                      quote={testimonial.quote}
                      name={testimonial.name}
                      role={testimonial.role}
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