import { Link } from "@/i18n/navigation";
import { ArrowUpRight, Megaphone } from "lucide-react";

import type { AdminDashboardServiceRequest } from "@/lib/api/admin-dashboard-api";

type PromotionRequestsCardProps = {
  promotions: AdminDashboardServiceRequest[];
};

function formatPromotionType(metadata: string | null) {
  if (!metadata) return "Promotion Request";

  try {
    const parsed = JSON.parse(metadata) as {
      promotion_type?: string;
    };

    if (!parsed.promotion_type) {
      return "Promotion Request";
    }

    return parsed.promotion_type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  } catch {
    return "Promotion Request";
  }
}

export function PromotionRequestsCard({
  promotions,
}: PromotionRequestsCardProps) {
  return (
    <section className="min-w-0 rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.045)] dark:border-white/10 dark:bg-white/4.5 dark:shadow-none">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
            Promotion Requests
          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
            Latest campaign submissions
          </p>
        </div>

        <Link
          href="/admin/promotions"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
        >
          View
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-3">
        {promotions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-6 text-center">
            <p className="text-sm text-slate-500 dark:text-white/45">
              No promotion requests available.
            </p>
          </div>
        ) : (
          promotions.map((promotion) => (
            <article
              key={promotion.uuid}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4 transition-colors hover:bg-slate-100/70 dark:hover:bg-white/3"
            >
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Megaphone className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                  {promotion.fullname}
                </h3>

                <p className="mt-1 truncate text-xs text-slate-500 dark:text-white/45">
                  {formatPromotionType(promotion.metadata_json)}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-primary">
                  ${promotion.amount}
                </p>

                <p
                  className={`mt-1 text-xs font-medium capitalize ${
                    promotion.status === "paid"
                      ? "text-primary"
                      : "text-amber-700 dark:text-yellow-300"
                  }`}
                >
                  {promotion.status}
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
