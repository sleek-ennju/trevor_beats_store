"use client";

import { useEffect, useRef, useState } from "react";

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
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frameId = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setDisplayValue(value);
          observer.disconnect();
          return;
        }

        const start = performance.now();
        const durationMs = duration * 1000;
        const update = (now: number) => {
          const progress = Math.min((now - start) / durationMs, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          setDisplayValue(Math.round(value * easedProgress));

          if (progress < 1) frameId = requestAnimationFrame(update);
        };

        frameId = requestAnimationFrame(update);
        observer.disconnect();
      },
      { rootMargin: "-15% 0px" }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [duration, value]);

  return (
    <div ref={ref} className="space-y-2">
      <div className="font-heading text-4xl font-semibold tracking-tight text-primary md:text-5xl">
        <span>{displayValue}</span>
        {suffix}
      </div>

      <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary/90">
        {label}
      </p>
    </div>
  );
}
