"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Megaphone, Search } from "lucide-react";

import { cn } from "@/lib/utils/utils";
import {
  getAdminPromotions,
  getAdminSinglePromotion,
  searchAdminPromotions,
  type AdminPromotion,
  type AdminSearchPromotion,
  type AdminSinglePromotion,
} from "@/lib/api/admin-promotions-api";

import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

import { AdminPromotionDetailsDrawer } from "@/components/admin/promotions/admin-promotion-details-drawer";
import { AdminPromotionRowActions } from "@/components/admin/promotions/admin-promotion-row-actions";

const DEFAULT_LIMIT = 5;

type PromotionRow = AdminPromotion | AdminSearchPromotion;

function formatMoney(value: number, currency: string) {
  return `${currency} ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getTrackTitle(promotion: PromotionRow) {
  return "promotion_details" in promotion
    ? promotion.promotion_details.track_title
    : promotion.service_title;
}

function getPromotionType(promotion: PromotionRow) {
  return "promotion_details" in promotion
    ? promotion.promotion_details.promotion_type
    : "Promotion";
}

function getAmount(promotion: PromotionRow) {
  return typeof promotion.amount === "number"
    ? promotion.amount
    : Number(promotion.amount);
}

function getCurrency(promotion: PromotionRow) {
  return "currency" in promotion ? promotion.currency : "USD";
}

function getDate(promotion: PromotionRow) {
  return "created_at_formatted" in promotion
    ? promotion.created_at_formatted
    : promotion.created_at;
}

function toAdminPromotion(promotion: PromotionRow): AdminPromotion {
  if ("promotion_details" in promotion) return promotion;

  return {
    uuid: promotion.uuid,
    service_type: "promotions",
    service_title: promotion.service_title,
    amount: Number(promotion.amount),
    currency: "USD",
    status: promotion.status,
    admin_notes: null,
    user_notes: null,
    paid_at: null,
    created_at: promotion.created_at,
    updated_at: promotion.created_at,
    order_uuid: "",
    order_number: promotion.uuid,
    user_uuid: promotion.user_uuid,
    user_name: promotion.user_name,
    user_email: promotion.user_email,
    user_phone: null,
    metadata: {
      message: "",
      track_link: "",
      track_title: promotion.service_title,
      promotion_type: "Promotion",
    },
    service_type_label: "Promotion",
    status_label: formatStatus(promotion.status),
    created_at_formatted: promotion.created_at,
    updated_at_formatted: promotion.created_at,
    promotion_details: {
      message: "",
      track_link: "",
      track_title: promotion.service_title,
      promotion_type: "Promotion",
    },
  };
}

export function AdminPromotionsPageContent() {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);
  const searchParams = useSearchParams();
  const promotionUuidFromUrl = searchParams.get("promotion");
  const lastOpenedPromotionRef = useRef<string | null>(null);

  const [selectedPromotion, setSelectedPromotion] =
    useState<AdminSinglePromotion | null>(null);
  const [loadingSinglePromotion, setLoadingSinglePromotion] = useState(false);

  const [promotions, setPromotions] = useState<PromotionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPromotions = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);

      const searchQuery = search.trim();

      const response = searchQuery
        ? await searchAdminPromotions(token, {
            page,
            limit,
            query: searchQuery,
          })
        : await getAdminPromotions(token, {
            page,
            limit,
            status: status || undefined,
          });

      setPromotions(response.data.data);
      setTotal(response.data.pagination.total);
      setTotalPages(response.data.pagination.total_pages);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not load promotions";

      showToast(message);
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, search, status, showToast]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchPromotions();
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [fetchPromotions]);

  const handleViewPromotion = useCallback(
    async (promotionUuid: string) => {
      if (!token) {
        showToast("Please login again");
        return;
      }

      try {
        setLoadingSinglePromotion(true);
        setSelectedPromotion(null);

        const response = await getAdminSinglePromotion(token, promotionUuid);

        setSelectedPromotion(response.data.data);
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not load promotion details";

        showToast(message);
      } finally {
        setLoadingSinglePromotion(false);
      }
    },
    [token, showToast]
  );

  useEffect(() => {
    if (!promotionUuidFromUrl) return;

    if (lastOpenedPromotionRef.current === promotionUuidFromUrl) {
      return;
    }

    lastOpenedPromotionRef.current = promotionUuidFromUrl;

    void handleViewPromotion(promotionUuidFromUrl);
  }, [promotionUuidFromUrl, handleViewPromotion]);

  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  return (
    <>
      <div className="space-y-6 pb-10">
        <section className="flex flex-col justify-between gap-5 rounded-4xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-6 backdrop-blur-xl lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Promotions
            </p>

            <h1 className="mt-3 font-heading text-3xl font-semibold text-slate-950 dark:text-white md:text-4xl">
              Promotion Requests
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-white/55">
              Manage paid promotion submissions, customer tracks, campaign
              types, and promotion activity.
            </p>
          </div>

          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
            <Megaphone className="h-6 w-6" />
          </div>
        </section>

        <section className="overflow-visible rounded-[1.75rem] border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 backdrop-blur-xl">
          <div className="flex flex-col gap-4 border-b border-slate-200/90 dark:border-white/10 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search promotion requests..."
                className="h-11 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 pl-11 pr-4 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:w-80"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={status}
                disabled={Boolean(search.trim())}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <option value="">Status: All</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
                <option value="refund">Refund</option>
              </select>

              
            </div>
          </div>

          <div className="divide-y divide-white/10">
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /><p className="text-sm text-slate-500 dark:text-white/45">Loading promotions...</p></div>
            ) : promotions.length === 0 ? (
              <div className="px-6 py-16 text-center"><p className="font-heading text-xl font-semibold text-slate-950 dark:text-white">No promotions found</p><p className="mt-2 text-sm text-slate-500 dark:text-white/45">Try changing your search or filters.</p></div>
            ) : promotions.map((promotion) => {
              const trackTitle = getTrackTitle(promotion); const promotionType = getPromotionType(promotion); const amount = getAmount(promotion); const currency = getCurrency(promotion); const date = getDate(promotion); const actionPromotion = toAdminPromotion(promotion);
              return (
                <article key={promotion.uuid} className="grid gap-4 px-5 py-5 text-sm text-slate-600 dark:text-white/65 lg:grid-cols-[minmax(0,1.5fr)_minmax(11rem,.8fr)_auto] lg:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><p title={trackTitle} className="truncate font-semibold text-white">{trackTitle}</p><span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", promotion.status === "paid" && "bg-primary/15 text-primary", promotion.status === "pending" && "bg-yellow-500/15 text-amber-700 dark:text-yellow-300", promotion.status === "processing" && "bg-blue-500/15 text-blue-700 dark:text-blue-300", promotion.status === "refund" && "bg-purple-500/15 text-purple-700 dark:text-purple-300", promotion.status === "failed" && "bg-red-500/15 text-red-600 dark:text-red-300")}>{formatStatus(promotion.status)}</span></div>
                    <p className="mt-1 truncate font-medium text-slate-900 dark:text-white/85">{promotion.user_name}</p><p className="truncate text-xs text-slate-500 dark:text-white/40">{promotion.user_email} · {actionPromotion.order_number}</p>
                  </div>
                  <div><p className="font-semibold text-slate-900 dark:text-white/85">{formatMoney(amount, currency)}</p><p className="mt-1 text-xs text-slate-500 dark:text-white/50">{promotionType}</p><p className="mt-1 text-xs text-slate-500 dark:text-white/40">{date}</p></div>
                  <div className="justify-self-start lg:justify-self-end"><AdminPromotionRowActions promotion={actionPromotion} onView={handleViewPromotion} onRefresh={fetchPromotions} /></div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-200/90 dark:border-white/10 px-5 py-4 text-sm text-slate-500 dark:text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {firstItem} to {lastItem} of {total} promotion requests
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <span>Rows per page</span>

              <select
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-3 py-2 text-slate-950 dark:text-white outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>

              <span className="ml-2">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-2 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                Prev
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-2 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>

      <AdminPromotionDetailsDrawer
        promotion={selectedPromotion}
        loading={loadingSinglePromotion}
        onClose={() => {
          setSelectedPromotion(null);
          setLoadingSinglePromotion(false);
        }}
      />
    </>
  );
}
