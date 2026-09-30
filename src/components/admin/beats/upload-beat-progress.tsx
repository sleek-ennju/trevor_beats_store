"use client";

import { Check } from "lucide-react";

const steps = [
  "Beat Details",
  "Pricing",
  "Files",
  "Review",
];

type UploadBeatProgressProps = {
  currentStep: number;
};

export function UploadBeatProgress({
  currentStep,
}: UploadBeatProgressProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      {steps.map((step, index) => {
        const stepNumber = index + 1;

        const completed = stepNumber < currentStep;
        const active = stepNumber === currentStep;

        return (
          <div
            key={step}
            className="flex flex-1 items-center gap-2"
          >
            <div
              className={[
                "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                completed &&
                  "border-primary bg-primary text-white",
                active &&
                  "border-primary text-primary",
                !completed &&
                  !active &&
                  "border-slate-200/90 dark:border-white/10 text-slate-500 dark:text-white/40",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {completed ? (
                <Check className="h-4 w-4" />
              ) : (
                stepNumber
              )}
            </div>

            <div className="hidden min-w-0 flex-1 md:block">
              <p
                className={[
                  "truncate text-xs font-medium",
                  active
                    ? "text-primary"
                    : "text-slate-500 dark:text-white/50",
                ].join(" ")}
              >
                {step}
              </p>
            </div>

            {index !== steps.length - 1 && (
              <div className="hidden h-px flex-1 bg-slate-100 dark:bg-white/10 md:block" />
            )}
          </div>
        );
      })}
    </div>
  );
}
