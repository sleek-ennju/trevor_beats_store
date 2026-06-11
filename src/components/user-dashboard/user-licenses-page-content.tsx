"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  Download,
  FileAudio,
  FileArchive,
  FileText,
  Loader2,
  Search,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { generateLicenseAgreementPdf } from "@/lib/pdf/generate-license-agreement-pdf";
import {
  downloadUserPurchasedMp3File,
  downloadUserPurchasedStemsZipFile,
  downloadUserPurchasedWavFile,
  getUserBeatLicenses,
  type UserLicenseRecord,
} from "@/lib/api/user-dashboard-api";

import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { cn } from "@/lib/utils/utils";

const DEFAULT_LIMIT = 10;

type LicenseAssetType = "mp3" | "wav" | "zip";

function getSafeFileName(value: string) {
  return value
    .trim()
    .replace(/[^a-z0-9]/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function getLicenseAssets(license: UserLicenseRecord) {
  const tier = license.license_tier.name.toLowerCase();

  if (tier === "basic") {
    return [
      {
        type: "mp3" as const,
        label: "Download MP3",
        description: "Licensed MP3 file",
        icon: FileAudio,
      },
    ];
  }

  if (tier === "standard") {
    return [
      {
        type: "wav" as const,
        label: "Download WAV",
        description: "High-quality WAV file",
        icon: FileAudio,
      },
    ];
  }

  if (tier === "unlimited" || tier === "exclusive") {
    return [
      {
        type: "wav" as const,
        label: "Download WAV",
        description: "High-quality WAV file",
        icon: FileAudio,
      },
      {
        type: "zip" as const,
        label: "Download Stems",
        description: "Stem files ZIP",
        icon: FileArchive,
      },
    ];
  }

  return [];
}

export function UserLicensesPageContent() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const showToast = useCartToastStore((state) => state.showToast);
  const t = useTranslations("UserLicenses");

  const [licenses, setLicenses] = useState<UserLicenseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [downloadingAsset, setDownloadingAsset] = useState<string | null>(null);

  const filteredLicenses = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return licenses;

    return licenses.filter((item) =>
      [
        item.beat.title,
        item.beat.genre,
        item.license.key,
        item.license_tier.display_name,
        item.purchase.order_number,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [licenses, search]);

  const fetchLicenses = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);

      const response = await getUserBeatLicenses(token, {
        page,
        limit,
      });

      setLicenses(response.data.data);
      setTotal(response.data.pagination.total);
      setTotalPages(response.data.pagination.total_pages);
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : t("couldNotLoadLicenses")
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, showToast, t]);

  useEffect(() => {
    void fetchLicenses();
  }, [fetchLicenses]);

  const handleDownloadAsset = async (
    license: UserLicenseRecord,
    type: LicenseAssetType
  ) => {
    if (!token) {
      showToast(t("loginAgain"));
      return;
    }

    const assetKey = `${license.license.uuid}-${type}`;

    try {
      setDownloadingAsset(assetKey);

      const blob =
        type === "mp3"
          ? await downloadUserPurchasedMp3File(token, license.license.uuid)
          : type === "wav"
            ? await downloadUserPurchasedWavFile(token, license.license.uuid)
            : await downloadUserPurchasedStemsZipFile(
                token,
                license.license.uuid
              );

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      const extension = type === "zip" ? "zip" : type;
      const safeTitle = getSafeFileName(license.beat.title);

      link.href = url;
      link.download = `${safeTitle || "trevor-beats"}-${license.license.key}.${extension}`;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      showToast(t("downloadStarted"));

      await fetchLicenses();
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : t("couldNotDownloadBeat")
      );
    } finally {
      setDownloadingAsset(null);
    }
  };

  const handleDownloadAgreement = (license: UserLicenseRecord) => {
    try {
      generateLicenseAgreementPdf(license, user);
      showToast(t("licenseAgreementGenerated"));
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : t("licenseAgreementFailed")
      );
    }
  };

  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  return (
    <div className="space-y-6 pb-16">
      <section className="rounded-4xl border border-border bg-card/80 p-6 shadow-sm md:p-8">
        <div className="flex items-center justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("eyebrow")}
            </p>

            <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground md:text-4xl">
              {t("title")}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary md:inline-flex">
            <BadgeCheck className="h-6 w-6" />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-4xl border border-border bg-card/80 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              {t("purchasedLicenses")}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {t("showingResults", {
                first: firstItem,
                last: lastItem,
                total,
              })}
            </p>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("searchPlaceholder")}
              className="h-11 w-full rounded-2xl border border-border bg-background pl-11 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary sm:w-80"
            />
          </div>
        </div>

        <div className="p-4 md:p-5">
          {loading ? (
            <div className="flex min-h-96 flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />

              <p className="text-sm text-muted-foreground">
                {t("loadingLicenses")}
              </p>
            </div>
          ) : filteredLicenses.length === 0 ? (
            <div className="flex min-h-96 flex-col items-center justify-center text-center">
              <p className="font-heading text-xl font-semibold text-foreground">
                {t("noLicensesFound")}
              </p>

              <p className="mt-2 text-sm text-muted-foreground">
                {t("noLicensesDescription")}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredLicenses.map((item) => (
                <UserPurchasedLicenseCard
                  key={`${item.license.uuid}-${item.beat.uuid}-${item.purchase.order_number}`}
                  license={item}
                  downloadingAsset={downloadingAsset}
                  onDownloadAsset={handleDownloadAsset}
                  onDownloadAgreement={handleDownloadAgreement}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-border px-5 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span>{t("rowsPerPage")}</span>

            <select
              value={limit}
              onChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(1);
              }}
              className="rounded-xl border border-border bg-background px-3 py-2 text-foreground outline-none"
            >
              <option value={10}>10</option>
              <option value={12}>12</option>
              <option value={20}>20</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span>{t("pageOf", { page, totalPages })}</span>

            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="rounded-xl border border-border bg-background px-3 py-2 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
            >
              {t("prev")}
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="rounded-xl border border-border bg-background px-3 py-2 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
            >
              {t("next")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function UserPurchasedLicenseCard({
  license,
  downloadingAsset,
  onDownloadAsset,
  onDownloadAgreement,
}: {
  license: UserLicenseRecord;
  downloadingAsset: string | null;
  onDownloadAsset: (license: UserLicenseRecord, type: LicenseAssetType) => void;
  onDownloadAgreement: (license: UserLicenseRecord) => void;
}) {
  const assets = getLicenseAssets(license);

  return (
    <article className="overflow-hidden rounded-4xl border border-border bg-background shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-(--shadow-glow-sm)">
      <div className="relative aspect-[1.7/1] bg-muted">
        <Image
          src={license.beat.cover_image}
          alt={license.beat.title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/15 to-transparent" />

        <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {license.license_tier.display_name}
        </span>

        <span
          className={cn(
            "absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur",
            license.license.is_active
              ? "bg-primary/90 text-white"
              : "bg-red-500/90 text-white"
          )}
        >
          {license.license.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <h3 className="font-heading text-2xl font-semibold text-foreground">
            {license.beat.title}
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            {license.beat.genre} • {license.beat.bpm} BPM •{" "}
            {license.beat.key_signature}
          </p>
        </div>

        <section className="rounded-3xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Download Files
          </p>

          <div className="mt-4 grid gap-3">
            {assets.map((asset) => {
              const assetKey = `${license.license.uuid}-${asset.type}`;
              const isDownloading = downloadingAsset === assetKey;
              const Icon = asset.icon;

              return (
                <button
                  key={asset.type}
                  type="button"
                  disabled={!license.license.is_active || isDownloading}
                  onClick={() => onDownloadAsset(license, asset.type)}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl bg-primary px-5 py-4 text-left text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-60"
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                      {isDownloading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </span>

                    <span>
                      <span className="block text-sm font-semibold">
                        {isDownloading ? "Preparing..." : asset.label}
                      </span>

                      <span className="mt-0.5 block text-xs text-white/75">
                        {asset.description}
                      </span>
                    </span>
                  </span>

                  <Download className="h-4 w-4 opacity-80" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Documents
          </p>

          <button
            type="button"
            onClick={() => onDownloadAgreement(license)}
            className="mt-4 flex w-full items-center justify-between gap-4 rounded-2xl border border-border bg-background px-5 py-4 text-left text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <span className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileText className="h-5 w-5" />
              </span>

              <span>
                <span className="block text-sm font-semibold">
                  License Agreement PDF
                </span>

                <span className="mt-0.5 block text-xs text-muted-foreground">
                  Download your signed license document
                </span>
              </span>
            </span>

            <Download className="h-4 w-4" />
          </button>
        </section>

        <section className="grid gap-3 rounded-3xl border border-border bg-card p-4 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
              License Key
            </p>

            <p className="mt-1 truncate font-mono text-xs font-semibold text-foreground">
              {license.license.key}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
              Purchased
            </p>

            <p className="mt-1 text-sm font-semibold text-foreground">
              {new Date(license.license.purchase_date).toLocaleDateString()}
            </p>
          </div>
        </section>
      </div>
    </article>
  );
}