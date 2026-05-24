"use client";

import { useMemo, useState } from "react";
import {
  MoreVertical,
  Search,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import {
  AdminOrderDetailsDrawer,
  type AdminOrder,
} from "@/components/admin/orders/admin-order-details-drawer";

const orders: AdminOrder[] = [
  {
    id: "#10234",
    customerName: "John Doe",
    customerEmail: "john.doe@example.com",
    beatName: "Trap Soul Beat",
    licenseType: "Basic",
    amount: 79.99,
    paymentMethod: "Credit Card (Visa)",
    status: "Paid",
    date: "Jan 15, 2026",
  },
  {
    id: "#10235",
    customerName: "John Kelving Malachi",
    customerEmail: "malachi@example.com",
    beatName: "Midnight Vibes",
    licenseType: "Unlimited",
    amount: 150,
    paymentMethod: "Paystack",
    status: "Pending",
    date: "May 24, 2026",
  },
  {
    id: "#10236",
    customerName: "Sarah Adams",
    customerEmail: "sarah@example.com",
    beatName: "Dark Trap Beat",
    licenseType: "Standard",
    amount: 150,
    paymentMethod: "PayPal",
    status: "Paid",
    date: "May 24, 2026",
  },
  {
    id: "#10237",
    customerName: "David Elvis",
    customerEmail: "david@example.com",
    beatName: "Summer Breeze",
    licenseType: "Unlimited",
    amount: 150,
    paymentMethod: "Stripe",
    status: "Failed",
    date: "May 24, 2026",
  },
  {
    id: "#10238",
    customerName: "Rhea Novak",
    customerEmail: "rhea@example.com",
    beatName: "Dark Trap Beat",
    licenseType: "Standard",
    amount: 150,
    paymentMethod: "Crypto",
    status: "Paid",
    date: "May 24, 2026",
  },
];

export function AdminOrdersPageContent() {
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const [search, setSearch] = useState("");

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((order) =>
      [
        order.id,
        order.customerName,
        order.customerEmail,
        order.beatName,
        order.licenseType,
        order.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [search]);

  return (
    <>
      <div className="space-y-6 pb-10">
        <section className="flex flex-col justify-between gap-5 rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl lg:flex-row lg:items-end">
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

        <section className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.045] backdrop-blur-xl">
          <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search orders..."
                className="h-11 w-full rounded-2xl border border-white/10 bg-black/20 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:w-80"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select className="h-11 rounded-2xl border border-white/10 bg-black/20 px-4 text-sm text-white outline-none focus:border-primary/50">
                <option>Status: All</option>
                <option>Paid</option>
                <option>Pending</option>
                <option>Failed</option>
              </select>

              <select className="h-11 rounded-2xl border border-white/10 bg-black/20 px-4 text-sm text-white outline-none focus:border-primary/50">
                <option>Date: Newest First</option>
                <option>Date: Oldest First</option>
              </select>

              <button
                type="button"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/70 transition-colors hover:text-primary"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] table-fixed text-left">
                <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-[0.14em] text-white/35">
                        <th className="w-36 px-6 py-4 font-medium">Order ID</th>
                        <th className="w-72 px-6 py-4 font-medium">Customer Name</th>
                        <th className="w-72 px-6 py-4 font-medium">Beat Name</th>
                        <th className="w-44 px-6 py-4 font-medium">License Type</th>
                        <th className="w-36 px-6 py-4 font-medium">Amount</th>
                        <th className="w-36 px-6 py-4 font-medium">Status</th>
                        <th className="w-44 px-6 py-4 font-medium">Date</th>
                        <th className="w-28 px-6 py-4 text-right font-medium">Action</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                {filteredOrders.map((order) => (
                    <tr key={order.id} className="text-sm text-white/65">
                    <td className="px-6 py-5 font-semibold text-white">
                        {order.id}
                    </td>

                    <td className="px-6 py-5">
                        <p className="whitespace-nowrap font-medium text-white/85">
                        {order.customerName}
                        </p>

                        <p className="mt-1 whitespace-nowrap text-xs text-white/35">
                        {order.customerEmail}
                        </p>
                    </td>

                    <td className="px-6 py-5">
                        <p className="whitespace-nowrap font-medium text-white/80">
                        {order.beatName}
                        </p>
                    </td>

                    <td className="px-6 py-5">
                        <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/70">
                        {order.licenseType}
                        </span>
                    </td>

                    <td className="px-6 py-5 whitespace-nowrap">
                        ${order.amount.toFixed(2)}
                    </td>

                    <td className="px-6 py-5">
                        <span
                        className={cn(
                            "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                            order.status === "Paid" && "bg-primary/15 text-primary",
                            order.status === "Pending" &&
                            "bg-yellow-500/15 text-yellow-300",
                            order.status === "Failed" && "bg-red-500/15 text-red-300"
                        )}
                        >
                        {order.status}
                        </span>
                    </td>

                    <td className="px-6 py-5 whitespace-nowrap text-white/45">
                        {order.date}
                    </td>

                    <td className="px-6 py-5 text-right">
                        <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/60 transition-colors hover:text-primary"
                        >
                        <MoreVertical className="h-4 w-4" />
                        </button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>

          <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-4 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>Showing 1 to {filteredOrders.length} of 60 Orders</p>

            <div className="flex items-center gap-3">
              <span>Rows per page</span>

              <select className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-white outline-none">
                <option>5</option>
                <option>10</option>
                <option>20</option>
              </select>

              <span className="ml-2">Page 1 of 12</span>
            </div>
          </div>
        </section>
      </div>

      <AdminOrderDetailsDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </>
  );
}