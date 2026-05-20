"use client";

import { Check, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils/utils";
import { useSoulTransferStore } from "@/store/soul-transfer-store";

export type LicenseOption = {
  id: string;
  name: string;
  price: number;
  features: string[];
};

type LicenseListCardProps = {
  licenses: LicenseOption[];
  selectedLicenseId?: string | null;
  onSelectLicense?: (license: LicenseOption) => void;
  className?: string;
};

export function LicenseListCard({
  licenses,
  selectedLicenseId,
  onSelectLicense,
  className,
}: LicenseListCardProps) {
  const t = useTranslations("LicenseListCard");
  const triggerSoulTransfer = useSoulTransferStore((state) => state.trigger);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-(--radius-4) border border-border bg-card/80",
        className
      )}
    >
      <div className="border-b border-border bg-card px-5 py-4">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          {t("title")}
        </h2>
      </div>

      <div className="space-y-8 px-5 py-5">
        {licenses.map((license) => {
          const isSelected = selectedLicenseId === license.id;

          return (
            <article
              key={license.id}
              className={cn(
                "flex items-start justify-between gap-4 rounded-(--radius-3) border px-4 py-4 transition-all duration-200",
                isSelected
                  ? "scale-[1.01] border-primary bg-primary/5 shadow-[0_0_0_1px_rgba(34,197,94,0.25),0_0_20px_rgba(34,197,94,0.15)]"
                  : "border-transparent"
              )}
            >
              <div className="min-w-0">
                <h3 className="text-2xl font-semibold text-primary">
                  {license.name}
                </h3>

                <p className="mt-2 text-2xl font-semibold text-foreground">
                  ${license.price}
                </p>

                <p className="mt-3 text-[1.125rem] leading-8 text-muted-foreground">
                  {license.features.join(" • ")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectLicense?.(license);
                  triggerSoulTransfer();
                }}
                aria-label={t("selectLicense", {
                  name: license.name,
                })}
                className={cn(
                  "mt-2 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white transition-colors",
                  isSelected
                    ? "bg-primary shadow-[0_0_12px_rgba(34,197,94,0.5)]"
                    : "bg-primary hover:bg-primary-hover active:scale-95"
                )}
              >
                {isSelected ? (
                  <Check className="h-6 w-6" />
                ) : (
                  <Plus className="h-6 w-6" />
                )}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}