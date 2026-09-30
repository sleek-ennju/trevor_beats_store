"use client";

import { Crown, Disc3, Infinity, Music, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils/utils";
import type { UploadBeatForm } from "./upload-beat-types";

type UploadBeatStepPricingProps = {
  form: UploadBeatForm;
  updateLicenses: (
    tier: keyof UploadBeatForm["licenses"],
    value: string
  ) => void;
};

const licenseCards = [
  {
    tier: "basic",
    title: "Basic",
    description: "MP3 license for smaller releases.",
    icon: Music,
    badge: "MP3",
  },
  {
    tier: "standard",
    title: "Standard",
    description: "WAV license for commercial releases.",
    icon: Disc3,
    badge: "WAV",
  },
  {
    tier: "unlimited",
    title: "Unlimited",
    description: "WAV + stems for unlimited usage.",
    icon: Infinity,
    badge: "WAV + STEMS",
  },
  {
    tier: "exclusive",
    title: "Exclusive",
    description: "Exclusive rights with WAV + stems.",
    icon: ShieldCheck,
    badge: "EXCLUSIVE",
  },
] as const;



export function UploadBeatStepPricing({
  form,
}: UploadBeatStepPricingProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
          License Pricing
        </h3>

        <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
          Pricing is fixed for all beats and will be attached automatically.
        </p>
      </div>

      <div className="grid gap-4">
        {licenseCards.map((license) => {
          const Icon = license.icon;

          return (
            <article
              key={license.tier}
              className={cn(
                "rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.035] p-5",
                "transition-colors hover:border-primary/30"
              )}
            >
              <div className="flex items-start gap-4">
                <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                        {license.title}
                      </h4>

                      <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-white/45">
                        {license.description}
                      </p>
                    </div>

                    {license.badge && (
                      <div className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                        <Crown className="h-3.5 w-3.5" />
                        {license.badge}
                      </div>
                    )}
                  </div>

                  <div className="mt-5">
                    <label className="text-sm font-medium text-slate-600 dark:text-white/65">
                      Fixed Price
                    </label>

                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 dark:text-white/35">
                        $
                      </span>

                      <input
                        readOnly
                        value={form.licenses[license.tier]}
                        className="h-12 w-full cursor-not-allowed rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 pl-8 pr-4 text-sm text-slate-600 dark:text-white/65 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}