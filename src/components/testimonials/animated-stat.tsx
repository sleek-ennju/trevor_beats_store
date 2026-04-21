"use client";

import { motion, useInView, useMotionValue, useSpring, useTransform, animate } from "framer-motion";

import { useEffect, useMemo, useRef } from "react";

type AnimatedStatProps = {
  value: number;
  suffix?: string;
  label: string;
  duration?: number;
};

export function AnimatedStat({
  value,
  suffix = "",
  label,
  duration = 1.4,
}: AnimatedStatProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { once: true, margin: "-15% 0px" });

  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    stiffness: 50,
    damping: 20,
    mass: 0.9,
  });

  const rounded = useTransform(springValue, (latest: number) => Math.round(latest));

  useEffect(() => {
    if (!isInView) return;

    const controls = animate(motionValue, value, {
        duration,
        ease: [0.22, 1, 0.36, 1],
    });

    return controls.stop;
  }, [duration, isInView, motionValue, value]);

  const formattedValue = useMemo(() => {
    return rounded;
  }, [rounded]);

  return (
    <div ref={ref} className="space-y-2">
      <div className="font-heading text-4xl font-semibold tracking-tight text-primary md:text-5xl">
        <motion.span>{formattedValue}</motion.span>
        {suffix}
      </div>

      <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary/90">
        {label}
      </p>
    </div>
  );
}