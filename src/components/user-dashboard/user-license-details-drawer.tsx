"use client";

import Image from "@/components/ui/smart-image";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Copy,
  Download,
  Loader2,
  Music2,
  ReceiptText,
  ShieldCheck,
  X,
} from "lucide-react";

import type { UserLicenseRecord } from "@/lib/api/user-dashboard-api";
import { cn } from "@/lib/utils/utils";
import { useCartToastStore } from "@/store/cart-toast-store";

type UserLicenseDetailsDrawerProps = {
  license: UserLicenseRecord | null;
  loading: boolean;
  downloading: boolean;
  onClose: () => void;
  onDownload: (licenseUuid: string) => void;
};

export function UserLicenseDetailsDrawer({
  license,
  loading,
  downloading,
  onClose,
  onDownload,
}: UserLicenseDetailsDrawerProps) {
  const showToast = useCartToastStore((state) => state.showToast);
  const t = useTranslations("UserLicenseDetailsDrawer");

  const handleCopy = async () => {
    if (!license?.license.key) return;

    await navigator.clipboard.writeText(license.license.key);
    showToast(t("licenseKeyCopied"));
  };

  return (
    <AnimatePresence>
      {(license || loading) && (
        <>
          <motion.button
            type="button"
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label={t("closeOverlay")}
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-90 flex h-dvh w-full max-w-2xl flex-col border-l border-border bg-background shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <div>
                <h2 className="font-heading text-xl font-semibold text-foreground">
                  {t("title")}
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  {license?.purchase.order_number ?? t("loadingLicense")}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-50"
                aria-label={t("closeDrawer")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              {loading ? (
                <div className="flex min-h-112 items-center justify-center">
                  <div className="text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    <p className="mt-3 text-sm text-muted-foreground">
                      {t("loadingDetails")}
                    </p>
                  </div>
                </div>
              ) : license ? (
                <div className="space-y-6">
                  <section className="overflow-hidden rounded-3xl border border-border bg-card">
                    <div className="relative aspect-video bg-muted">
                      <Image
                        src={license.beat.cover_image}
                        alt={license.beat.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 640px"
                      />
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                        {license.license_tier.display_name}
                      </p>

                      <h3 className="mt-2 font-heading text-2xl font-semibold text-foreground">
                        {license.beat.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {license.beat.description}
                      </p>
                    </div>
                  </section>

                  <section>
                    <SectionTitle icon={BadgeCheck} title={t("licenseInformation")} />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InfoPill label={t("licenseKey")} value={license.license.key} />
                      <InfoPill label={t("licenseType")} value={license.license_tier.display_name} />
                      <InfoPill
                        label={t("purchased")}
                        value={new Date(license.license.purchase_date).toLocaleDateString()}
                      />
                      <InfoPill
                        label={t("expires")}
                        value={license.license.expires_at ?? t("never")}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      className="mt-3 inline-flex h-10 items-center gap-2 rounded-2xl border border-border bg-card px-4 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
                    >
                      <Copy className="h-4 w-4" />
                      {t("copyLicenseKey")}
                    </button>
                  </section>

                  <section>
                    <SectionTitle icon={Music2} title={t("beatDetails")} />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InfoPill label={t("genre")} value={license.beat.genre} />
                      <InfoPill label={t("mood")} value={license.beat.mood} />
                      <InfoPill label={t("key")} value={license.beat.key_signature} />
                      <InfoPill label={t("bpm")} value={String(license.beat.bpm)} />
                      <InfoPill label={t("duration")} value={license.beat.duration} />
                      <InfoPill label={t("category")} value={license.beat.category} />
                    </div>
                  </section>

                  <section>
                    <SectionTitle icon={ShieldCheck} title={t("usageRights")} />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <RightPill label={t("commercialUse")} active={license.license.commercial_use} />
                      <RightPill label={t("exclusiveRights")} active={license.license.exclusive_rights} />
                      <RightPill label={t("physicalCopies")} active={license.license.physical_copies} />
                      <RightPill label={t("filmSync")} active={license.license.film_sync_allowed} />
                      <RightPill label={t("tvSync")} active={license.license.tv_sync_allowed} />
                    </div>
                  </section>

                  <section>
                    <SectionTitle icon={Download} title={t("limitsDownloads")} />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InfoPill label={t("downloadsUsed")} value={String(license.license.download_count)} />
                      <InfoPill
                        label={t("maxDownloads")}
                        value={license.license.max_downloads?.toString() ?? t("unlimited")}
                      />
                      <InfoPill
                        label={t("streamsUsed")}
                        value={license.license.streams_used.toLocaleString()}
                      />
                      <InfoPill
                        label={t("maxStreams")}
                        value={license.license.max_streams?.toLocaleString() ?? t("unlimited")}
                      />
                      <InfoPill label={t("radioStations")} value={String(license.license.max_radio_stations)} />
                    </div>
                  </section>

                  <section>
                    <SectionTitle icon={ReceiptText} title={t("purchaseInformation")} />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <InfoPill label={t("order")} value={license.purchase.order_number} />
                      <InfoPill label={t("amount")} value={`${license.purchase.currency} ${license.purchase.amount}`} />
                      <InfoPill label={t("seller")} value={license.seller.name || "Trevor Beats"} />
                      <InfoPill
                        label={t("orderDate")}
                        value={new Date(license.purchase.order_date).toLocaleDateString()}
                      />
                    </div>
                  </section>
                </div>
              ) : null}
            </div>

            <div className="border-t border-border px-6 py-5">
              <button
                type="button"
                disabled={!license?.license.is_active || downloading}
                onClick={() => {
                  if (!license) return;
                  onDownload(license.license.uuid);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-60"
              >
                {downloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("preparingDownload")}
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    {t("downloadBeat")}
                  </>
                )}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function SectionTitle({
  icon: Icon,
  title,
}: {
  icon: React.ElementType;
  title: string;
}) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <Icon className="h-4 w-4 text-primary" />
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </h3>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-3">
      <p className="truncate text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p title={value} className="mt-1 truncate text-sm font-semibold text-foreground">
        {value}
      </p>
    </div>
  );
}

function RightPill({ label, active }: { label: string; active: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-3 text-sm font-semibold",
        active
          ? "border-primary/20 bg-primary/10 text-primary"
          : "border-border bg-card text-muted-foreground"
      )}
    >
      {active ? "✓" : "✕"} {label}
    </div>
  );
}