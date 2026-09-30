import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";

import type { AdminDashboardOrder } from "@/lib/api/admin-dashboard-api";

type RecentOrdersCardProps = {
  orders: AdminDashboardOrder[];
};

function formatUSD(value: string | number) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function RecentOrdersCard({
  orders,
}: RecentOrdersCardProps) {
  return (
    <section className="h-fit min-w-0 overflow-hidden rounded-[1.75rem] border border-slate-200/90 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.045)] dark:border-white/10 dark:bg-white/4.5 dark:shadow-none">
      <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-white/10 px-5 py-4">
        <div>
          <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
            Recent Orders
          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
            Latest beat and service payments
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
        >
          View all
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-215 text-left">
          <thead>
            <tr className="border-b border-slate-200/90 dark:border-white/10 text-xs uppercase tracking-[0.14em] text-slate-400 dark:text-white/35">
              <th className="px-5 py-4 font-medium">Order</th>

              <th className="px-5 py-4 font-medium">Customer</th>

              <th className="px-5 py-4 font-medium">Type</th>

              <th className="px-5 py-4 font-medium">Amount</th>

              <th className="px-5 py-4 font-medium">Payment</th>

              <th className="px-5 py-4 font-medium">Status</th>

              <th className="px-5 py-4 font-medium">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10">
            {orders.map((order) => (
              <tr
                key={order.uuid}
                className="text-sm text-slate-600 dark:text-white/65 transition-colors hover:bg-slate-100/70 dark:hover:bg-white/3"
              >
                <td className="px-5 py-4">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white/85">
                      {order.order_number}
                    </p>

                    <p className="mt-1 text-xs text-slate-400 dark:text-white/35">
                      {order.reference}
                    </p>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-white/80">
                      {order.customer_name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400 dark:text-white/35">
                      {order.customer_email}
                    </p>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-1 text-xs font-semibold capitalize text-slate-700 dark:text-white/70">
                    {order.order_type.replace("_", " ")}
                  </span>
                </td>

                <td className="px-5 py-4 font-medium text-slate-900 dark:text-white/85">
                  {formatUSD(order.total_amount)}
                </td>

                <td className="px-5 py-4">
                  <span className="capitalize text-slate-600 dark:text-white/55">
                    {order.payment_method}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      order.status === "paid"
                        ? "bg-primary/10 text-primary"
                        : "bg-yellow-500/12 text-amber-700 dark:text-yellow-300"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>

                <td className="px-5 py-4 text-slate-500 dark:text-white/45">
                  {formatDate(order.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
