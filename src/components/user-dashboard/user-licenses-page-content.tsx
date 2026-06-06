"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { BadgeCheck, Loader2, Search } from "lucide-react";

import {
  downloadUserPurchasedBeatFile,
  getSingleUserLicense,
  getUserBeatLicenses,
  type UserLicenseRecord,
} from "@/lib/api/user-dashboard-api";

import { UserLicenseDetailsDrawer } from "./user-license-details-drawer";
import { UserLicenseRowActions } from "./user-license-row-actions";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useTranslations } from "next-intl";



const DEFAULT_LIMIT = 10;

export function UserLicensesPageContent() {
  const token = useAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);
  const t = useTranslations("UserLicenses");

  const [licenses, setLicenses] = useState<UserLicenseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [downloadingLicenseUuid, setDownloadingLicenseUuid] = useState<string | null>(null);
  const [selectedLicense, setSelectedLicense] = useState<UserLicenseRecord | null>(null);
  const [loadingSingleLicense, setLoadingSingleLicense] = useState(false);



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
        error instanceof Error ? error.message : "Could not load licenses"
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, showToast]);

  useEffect(() => {
    void fetchLicenses();
  }, [fetchLicenses]);
  

  const handleViewLicense = async (licenseUuid: string) => {
    if (!token) {
      showToast(t("loginAgain"));
      return;
    }

    try {
      setLoadingSingleLicense(true);
      setSelectedLicense(null);

      const response = await getSingleUserLicense(token, licenseUuid);

      setSelectedLicense(response.data.data);
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : t("couldNotLoadLicenseDetails")
      );
    } finally {
      setLoadingSingleLicense(false);
    }
  };

 const handleDownload = async (licenseUuid: string) => {
  if (!token) {
    showToast(t("loginAgain"));
    return;
  }

  try {
    setDownloadingLicenseUuid(licenseUuid);

    const blob = await downloadUserPurchasedBeatFile(token, licenseUuid);

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "trevor-beats-download.wav";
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
    setDownloadingLicenseUuid(null);
  }
};

  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  return (

    <>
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

          <div className="overflow-x-auto">
            <table className="w-full min-w-245 table-fixed text-left">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="w-80 px-6 py-4 font-medium">{t("beat")}</th>
                  <th className="w-44 px-6 py-4 font-medium">{t("license")}</th>
                  <th className="w-56 px-6 py-4 font-medium">{t("licenseKey")}</th>
                  <th className="w-44 px-6 py-4 font-medium">{t("purchased")}</th>
                  <th className="w-36 px-6 py-4 font-medium">{t("downloads")}</th>
                  <th className="w-32 px-6 py-4 font-medium">{t("status")}</th>
                  <th className="w-32 px-6 py-4 text-right font-medium">
                    {t("action")}
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16">
                      <div className="flex flex-col items-center justify-center gap-3 text-center">
                        <Loader2 className="h-7 w-7 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">
                          {t("loadingLicenses")}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredLicenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <p className="font-heading text-xl font-semibold text-foreground">
                        {t("noLicensesFound")}
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {t("noLicensesDescription")}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredLicenses.map((item) => (
                    <tr
                      key={`${item.license.uuid}-${item.beat.uuid}-${item.purchase.order_number}`}
                      className="text-sm text-muted-foreground"
                    >
                      <td className="px-6 py-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <Image
                            src={item.beat.cover_image}
                            alt={item.beat.title}
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded-2xl object-cover"
                          />

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                              {item.beat.title}
                            </p>
                            <p className="mt-1 truncate text-xs">
                              {item.beat.genre} • {item.beat.bpm} BPM
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        {item.license_tier.display_name}
                      </td>

                      <td className="px-6 py-5">
                        <p className="truncate font-mono text-xs">
                          {item.license.key}
                        </p>
                      </td>

                      <td className="px-6 py-5 whitespace-nowrap">
                        {new Date(item.license.purchase_date).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-5">
                        {item.license.download_count}
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                          {item.license.is_active ? t("active") : t("inactive")}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <UserLicenseRowActions
                          license={item}
                          onView={handleViewLicense}
                          onDownload={handleDownload}
                          downloading={downloadingLicenseUuid === item.license.uuid}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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
                {t("pageOf", { page, totalPages })}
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

      <UserLicenseDetailsDrawer
        license={selectedLicense}
        loading={loadingSingleLicense}
        downloading={
          selectedLicense
            ? downloadingLicenseUuid === selectedLicense.license.uuid
            : false
        }
        onClose={() => {
          setSelectedLicense(null);
          setLoadingSingleLicense(false);
        }}
        onDownload={handleDownload}
      />
    </>
  );
}