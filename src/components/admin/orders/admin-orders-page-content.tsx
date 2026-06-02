"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { 
  Loader2, 
  Search, 
  ShoppingCart, 
  // SlidersHorizontal 
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import {
  getAdminOrders,
  getAdminSingleOrder,
  searchAdminOrders,
  type AdminOrder,
  type AdminSearchOrder,
  type AdminSingleOrder,
} from "@/lib/api/admin-orders-api";

import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

import { AdminOrderDetailsDrawer } from "@/components/admin/orders/admin-order-details-drawer";
import { AdminOrderRowActions } from "./admin-order-row-actions";

const DEFAULT_LIMIT = 5;

type OrderRow = AdminOrder | AdminSearchOrder;

function formatUSD(value: string | number) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getOrderNumber(order: OrderRow) {
  return "order_number" in order ? order.order_number : order.reference;
}

function getOrderType(order: OrderRow) {
  return "order_type" in order ? order.order_type ?? "Beat" : "Order";
}

function getItemCount(order: OrderRow) {
  return "total_items" in order ? order.total_items : order.items_count;
}

function getPaymentMethod(order: OrderRow) {
  return "payment_method" in order ? order.payment_method : "N/A";
}

export function AdminOrdersPageContent() {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);
  const searchParams = useSearchParams();
  const orderUuidFromUrl = searchParams.get("order");
  const lastOpenedOrderRef = useRef<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<AdminSingleOrder | null>(null);
  const [loadingSingleOrder, setLoadingSingleOrder] = useState(false);

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOrders = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);

      const searchQuery = search.trim();

      const response = searchQuery
        ? await searchAdminOrders(token, {
            page,
            limit,
            query: searchQuery,
          })
        : await getAdminOrders(token, {
            page,
            limit,
            status: status || undefined,
            payment_method: paymentMethod || undefined,
          });

      setOrders(response.data.data);
      setTotal(response.data.pagination.total);
      setTotalPages(response.data.pagination.total_pages);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not load orders";

      showToast(message);
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, search, status, paymentMethod, showToast]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchOrders();
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [fetchOrders]);

  const handleViewOrder = useCallback(
    async (orderUuid: string) => {
      if (!token) {
        showToast("Please login again");
        return;
      }

      try {
        setLoadingSingleOrder(true);
        setSelectedOrder(null);

        const response = await getAdminSingleOrder(token, orderUuid);

        setSelectedOrder(response.data.data);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Could not load order details";

        showToast(message);
      } finally {
        setLoadingSingleOrder(false);
      }
    },
    [token, showToast]
);

useEffect(() => {
  if (!orderUuidFromUrl) return;

  if (lastOpenedOrderRef.current === orderUuidFromUrl) {
    return;
  }

  lastOpenedOrderRef.current = orderUuidFromUrl;

  void handleViewOrder(orderUuidFromUrl);
}, [orderUuidFromUrl, handleViewOrder]);

  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  return (
    <>
      <div className="space-y-6 pb-10">
        <section className="flex flex-col justify-between gap-5 rounded-4xl border border-white/10 bg-white/4 p-6 backdrop-blur-xl lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Orders
            </p>

            <h1 className="mt-3 font-heading text-3xl font-semibold text-white md:text-4xl">
              Orders Management
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/55">
              Track purchases, licenses, customer payments, and complete order
              activities across the platform.
            </p>
          </div>

          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
            <ShoppingCart className="h-6 w-6" />
          </div>
        </section>

        <section className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/4.5 backdrop-blur-xl">
          <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search order, customer, or email..."
                className="h-11 w-full rounded-2xl border border-white/10 bg-black/20 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:w-80"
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
                className="h-11 rounded-2xl border border-white/10 bg-black/20 px-4 text-sm text-white outline-none focus:border-primary/50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <option value="">Status: All</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="refund">Refund</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>

              <select
                value={paymentMethod}
                disabled={Boolean(search.trim())}
                onChange={(event) => {
                  setPaymentMethod(event.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-2xl border border-white/10 bg-black/20 px-4 text-sm text-white outline-none focus:border-primary/50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <option value="">Payment: All</option>
                <option value="stripe">Stripe</option>
                <option value="paypal">PayPal</option>
                <option value="crypto">Crypto</option>
                <option value="paystack">Paystack</option>
              </select>

              {/* <button
                type="button"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/4 px-4 text-sm font-medium text-white/70 transition-colors hover:text-primary"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button> */}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-295 table-fixed text-left">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-[0.14em] text-white/35">
                  <th className="w-44 px-6 py-4 font-medium">Order ID</th>
                  <th className="w-72 px-6 py-4 font-medium">Customer</th>
                  <th className="w-44 px-6 py-4 font-medium">Order Type</th>
                  <th className="w-40 px-6 py-4 font-medium">Items</th>
                  <th className="w-40 px-6 py-4 font-medium">Amount</th>
                  <th className="w-40 px-6 py-4 font-medium">Payment</th>
                  <th className="w-36 px-6 py-4 font-medium">Status</th>
                  <th className="w-44 px-6 py-4 font-medium">Date</th>
                  <th className="w-28 px-6 py-4 text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-16">
                      <div className="flex flex-col items-center justify-center gap-3 text-center">
                        <Loader2 className="h-7 w-7 animate-spin text-primary" />
                        <p className="text-sm text-white/45">
                          Loading orders...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-16">
                      <div className="text-center">
                        <p className="font-heading text-xl font-semibold text-white">
                          No orders found
                        </p>

                        <p className="mt-2 text-sm text-white/45">
                          Try changing your search or filters.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const orderNumber = getOrderNumber(order);
                    const itemCount = getItemCount(order);
                    const payment = getPaymentMethod(order);

                    return (
                      <tr key={order.uuid} className="text-sm text-white/65">
                        <td className="px-6 py-5">
                          <p title={orderNumber} className="font-semibold text-white truncate">
                            {orderNumber}
                          </p>

                          <p className="mt-1 truncate text-xs text-white/35">
                            {order.reference}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="whitespace-nowrap font-medium text-white/85">
                            {order.customer_name}
                          </p>

                          <p className="mt-1 whitespace-nowrap text-xs text-white/35">
                            {order.customer_email}
                          </p>
                        </td>

                        <td className="px-6 py-5 capitalize">
                          {getOrderType(order)}
                        </td>

                        <td className="px-6 py-5 whitespace-nowrap">
                          {itemCount} item{itemCount === 1 ? "" : "s"}
                        </td>

                        <td className="px-6 py-5 whitespace-nowrap font-semibold text-white/85">
                          {formatUSD(order.total_amount)}
                        </td>

                        <td className="px-6 py-5 capitalize">{payment}</td>

                        <td className="px-6 py-5">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                              order.status === "paid" &&
                                "bg-primary/15 text-primary",
                              order.status === "pending" &&
                                "bg-yellow-500/15 text-yellow-300",
                              order.status === "processing" &&
                                "bg-blue-500/15 text-blue-300",
                              order.status === "refund" &&
                                "bg-purple-500/15 text-purple-300",
                              order.status === "failed" &&
                                "bg-red-500/15 text-red-300"
                            )}
                          >
                            {formatStatus(order.status)}
                          </span>
                        </td>

                        <td className="px-6 py-5 whitespace-nowrap text-white/45">
                          {formatDate(order.created_at)}
                        </td>

                        <td className="px-6 py-5 text-right">
                          <AdminOrderRowActions
                            order={{
                              uuid: order.uuid,
                              reference: order.reference,
                              order_number: orderNumber,
                              total_amount: order.total_amount,
                              currency: order.currency,
                              order_type: getOrderType(order),
                              status: order.status,
                              payment_method: payment,
                              created_at: order.created_at,
                              updated_at:
                                "updated_at" in order
                                  ? order.updated_at
                                  : order.created_at,
                              customer_uuid:
                                "customer_uuid" in order
                                  ? order.customer_uuid
                                  : order.user_uuid,
                              customer_name: order.customer_name,
                              customer_email: order.customer_email,
                              total_items: itemCount,
                              transaction_reference:
                                "transaction_reference" in order
                                  ? order.transaction_reference
                                  : null,
                              transaction_method:
                                "transaction_method" in order
                                  ? order.transaction_method
                                  : null,
                              transaction_status:
                                "transaction_status" in order
                                  ? order.transaction_status
                                  : null,
                            }}
                            onView={handleViewOrder}
                            onRefresh={fetchOrders}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-4 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {firstItem} to {lastItem} of {total} Orders
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <span>Rows per page</span>

              <select
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-white outline-none"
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
                className="rounded-xl border border-white/10 bg-white/4 px-3 py-2 text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                Prev
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                className="rounded-xl border border-white/10 bg-white/4 px-3 py-2 text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>

      <AdminOrderDetailsDrawer
        order={selectedOrder}
        loading={loadingSingleOrder}
        onClose={() => {
          setSelectedOrder(null);
          setLoadingSingleOrder(false);
        }}
      />
    </>
  );
}