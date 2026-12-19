"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "@/components/ui/smart-image";
import { Download, Loader2, Search } from "lucide-react";

import {
  downloadUserPurchasedBeatFile,
  getUserBeatLicenses,
  type UserLicenseRecord,
} from "@/lib/api/user-dashboard-api";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useTranslations } from "next-intl";

const DEFAULT_LIMIT = 10;

export function UserDownloadsPageContent() {
  const token = useAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);
  const t = useTranslations("UserDownloads");

  const [licenses, setLicenses] = useState<UserLicenseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [downloadingLicenseUuid, setDownloadingLicenseUuid] = useState<
    string | null
  >(null);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const filteredLicenses = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return licenses;

    return licenses.filter((item) =>
      [
        item.beat.title,
        item.license.key,
        item.license_tier.display_name,
        item.purchase.order_number,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [licenses, search]);

  const fetchDownloads = useCallback(async () => {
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
        error instanceof Error ? error.message : t("couldNotLoadDownloads")
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, showToast, t]);

  useEffect(() => {
    void fetchDownloads();
  }, [fetchDownloads]);

  const handleDownload = async (license: UserLicenseRecord) => {
    if (!token) {
      showToast(t("loginAgain"));
      return;
    }

    try {
      setDownloadingLicenseUuid(license.license.uuid);

      const blob = await downloadUserPurchasedBeatFile(
        token,
        license.license.uuid
      );

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      const safeBeatTitle = license.beat.title
        .replace(/[^a-z0-9]/gi, "-")
        .toLowerCase();

      link.href = url;
      link.download = `${safeBeatTitle || "trevor-beats"}-${license.license.key}.wav`;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      showToast(t("downloadStarted"));

      await fetchDownloads();
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : t("couldNotDownloadBeat")
      );
    } finally {
      setDownloadingLicenseUuid(null);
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
              {t("downloadsBadge")}
            </p>

            <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground md:text-4xl">
              {t("title")}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <div className="hidden h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary md:inline-flex">
            <Download className="h-6 w-6" />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-4xl border border-border bg-card/80 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              {t("availableDownloads")}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {t("showingResults", { first: firstItem, last: lastItem, total })}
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

        <div className="p-4">
          {loading ? (
            <div className="flex min-h-96 flex-col items-center justify-center text-center">
              <Loader2 className="mb-4 h-7 w-7 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                {t("loadingDownloads")}
              </p>
            </div>
          ) : filteredLicenses.length === 0 ? (
            <div className="flex min-h-96 flex-col items-center justify-center text-center">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Download className="h-6 w-6" />
              </div>

              <h3 className="font-heading text-xl font-semibold text-foreground">
                {t("noDownloadsFound")}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                {t("noDownloadsDescription")}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredLicenses.map((item) => (
                <article
                  key={`${item.license.uuid}-${item.beat.uuid}-${item.purchase.order_number}`}
                  className="overflow-hidden rounded-3xl border border-border bg-background shadow-sm"
                >
                  <div className="relative aspect-[1.55/1] bg-muted">
                    <Image
                      src={item.beat.cover_image}
                      alt={item.beat.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />

                    <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {item.license_tier.display_name}
                    </span>
                  </div>

                  <div className="p-4">
                    <h3 className="truncate font-heading text-lg font-semibold text-foreground">
                      {item.beat.title}
                    </h3>

                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {item.license.key}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                      <Info label={t("downloads")} value={String(item.license.download_count)} />
                      <Info
                        label={t("max")}
                        value={
                          item.license.max_downloads?.toString() ?? t("unlimited")
                        }
                      />
                      <Info
                        label={t("lastDownload")}
                        value={
                          item.license.last_downloaded_at
                            ? new Date(
                                item.license.last_downloaded_at
                              ).toLocaleDateString()
                            : t("never")
                        }
                      />
                      <Info
                        label={t("status")}
                        value={item.license.is_active ? t("active") : t("inactive")}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={
                        !item.license.is_active ||
                        downloadingLicenseUuid === item.license.uuid
                      }
                      onClick={() => void handleDownload(item)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-60"
                    >
                      {downloadingLicenseUuid === item.license.uuid ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {t("preparing")}
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          {t("downloadBeat")}
                        </>
                      )}
                    </button>
                  </div>
                </article>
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
            <span>
              {t("pageOf", {
                page,
                totalPages,
              })}
            </span>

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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <p className="text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>

      <p title={value} className="mt-1 truncate text-sm font-semibold text-foreground">
        {value}
      </p>
    </div>
  );
}