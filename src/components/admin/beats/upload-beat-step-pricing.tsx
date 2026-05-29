"use client";

import { Crown, Disc3, Infinity, Music } from "lucide-react";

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
    description: "Entry-level lease for smaller releases.",
    icon: Music,
  },
  {
    tier: "standard",
    title: "Standard",
    description: "Balanced license for serious artists.",
    icon: Disc3,
  },
  {
    tier: "unlimited",
    title: "Unlimited",
    description: "Highest non-exclusive usage package.",
    icon: Infinity,
  },
] as const;

export function UploadBeatStepPricing({
  form,
  updateLicenses,
}: UploadBeatStepPricingProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-xl font-semibold text-white">
          License Pricing
        </h3>

        <p className="mt-1 text-sm text-white/45">
          Set prices for the three license tiers available on the store.
        </p>
      </div>

      <div className="grid gap-4">
        {licenseCards.map((license) => {
          const Icon = license.icon;

          return (
            <article
              key={license.tier}
              className={cn(
                "rounded-3xl border border-white/10 bg-white/[0.035] p-5",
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
                      <h4 className="font-heading text-lg font-semibold text-white">
                        {license.title}
                      </h4>

                      <p className="mt-1 text-sm leading-6 text-white/45">
                        {license.description}
                      </p>
                    </div>

                    {license.tier === "unlimited" && (
                      <div className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                        <Crown className="h-3.5 w-3.5" />
                        Premium
                      </div>
                    )}
                  </div>

                  <div className="mt-5">
                    <label className="text-sm font-medium text-white/65">
                      Price
                    </label>

                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-white/35">
                        $
                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.licenses[license.tier]}
                        onChange={(event) =>
                          updateLicenses(license.tier, event.target.value)
                        }
                        placeholder="0.00"
                        className="h-12 w-full rounded-2xl border border-white/10 bg-black/25 pl-8 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-primary/50"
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