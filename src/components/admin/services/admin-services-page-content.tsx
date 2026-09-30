"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Music2, Search } from "lucide-react";

import {
  getAdminSessionServices,
  getAdminSingleSessionService,
  type AdminSessionService,
  type AdminSingleSessionService,
} from "@/lib/api/admin-services-api";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { ServiceDetailsDrawer } from "./service-details-drawer";
import { ServiceRowActions } from "./service-row-actions";
import { cn } from "@/lib/utils/utils";

const DEFAULT_LIMIT = 5;

export function AdminServicesPageContent() {
    const token = useAdminAuthStore((state) => state.token);
    const showToast = useCartToastStore((state) => state.showToast);
    const searchParams = useSearchParams();
    const serviceUuidFromUrl = searchParams.get("service");
    const lastOpenedServiceRef = useRef<string | null>(null);

    const [services, setServices] = useState<AdminSessionService[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [serviceType, setServiceType] = useState("");

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(DEFAULT_LIMIT);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const [selectedService, setSelectedService] =
    useState<AdminSingleSessionService | null>(null);

    const [loadingSingleService, setLoadingSingleService] = useState(false);

    const fetchServices = useCallback(async () => {
        if (!token) return;

        try {
        setLoading(true);

        const response = await getAdminSessionServices(token, {
            page,
            limit,
            search: search.trim() || undefined,
            status: status || undefined,
            service_type: serviceType || undefined,
        });

        setServices(response.data.data);
        setTotal(response.data.pagination.total);
        setTotalPages(response.data.pagination.total_pages);
        } catch (error: unknown) {
        showToast(
            error instanceof Error ? error.message : "Could not load services"
        );
        } finally {
        setLoading(false);
        }
    }, [token, page, limit, search, status, serviceType, showToast]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
        void fetchServices();
        }, 350);

        return () => window.clearTimeout(timeoutId);
    }, [fetchServices]);

    const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
    const lastItem = Math.min(page * limit, total);

    const handleViewService = useCallback(
        async (serviceUuid: string) => {
            if (!token) {
            showToast("Please login again");
            return;
            }

            try {
            setLoadingSingleService(true);
            setSelectedService(null);

            const response = await getAdminSingleSessionService(token, serviceUuid);

            setSelectedService(response.data.data);
            } catch (error: unknown) {
            showToast(
                error instanceof Error ? error.message : "Could not load service details"
            );
            } finally {
            setLoadingSingleService(false);
            }
        },
        [token, showToast]
    );

    useEffect(() => {
        if (!serviceUuidFromUrl) return;

        if (lastOpenedServiceRef.current === serviceUuidFromUrl) {
            return;
        }

        lastOpenedServiceRef.current = serviceUuidFromUrl;

        void handleViewService(serviceUuidFromUrl);
    }, [serviceUuidFromUrl, handleViewService]);

    function getServiceStatusClasses(status: string) {
        switch (status) {
            case "paid":
            return "bg-emerald-500/15 text-emerald-400";

            case "pending_payment":
            return "bg-amber-500/15 text-amber-400";

            case "completed":
            return "bg-sky-500/15 text-sky-400";

            case "cancelled":
            return "bg-red-500/15 text-red-400";

            case "failed":
            return "bg-red-500/15 text-red-400";

            case "draft":
            return "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-white/55";

            default:
            return "bg-primary/15 text-primary";
        }
    }

  return (
    <>
        <div className="space-y-6 pb-10">
        <section className="flex flex-col justify-between gap-5 rounded-4xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-6 backdrop-blur-xl lg:flex-row lg:items-end">
            <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                Services
            </p>

            <h1 className="mt-3 font-heading text-3xl font-semibold text-slate-950 dark:text-white md:text-4xl">
                Services Management
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-white/55">
                Manage studio bookings, songwriting requests, and mix & mastering
                service orders.
            </p>
            </div>

            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
            <Music2 className="h-6 w-6" />
            </div>
        </section>

        <section className="overflow-visible rounded-[1.75rem] border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 backdrop-blur-xl">
            <div className="flex flex-col gap-4 border-b border-slate-200/90 dark:border-white/10 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

                <input
                type="search"
                value={search}
                onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                }}
                placeholder="Search title, customer, or email..."
                className="h-11 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 pl-11 pr-4 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:w-80"
                />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
                <select
                value={serviceType}
                onChange={(event) => {
                    setServiceType(event.target.value);
                    setPage(1);
                }}
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
                >
                <option value="">Service: All</option>
                <option value="bookings">Studio Booking</option>
                <option value="songwriting">Songwriting</option>
                <option value="mix_mastering">Mix & Mastering</option>
                </select>

                <select
                value={status}
                onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                }}
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
                >
                <option value="">Status: All</option>
                <option value="draft">Draft</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="paid">Paid</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="failed">Failed</option>
                </select>
            </div>
            </div>

            <div className="divide-y divide-white/10">
              {loading ? (
                <div className="flex flex-col items-center gap-3 px-6 py-16 text-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /><p className="text-sm text-slate-500 dark:text-white/45">Loading services...</p></div>
              ) : services.length === 0 ? (
                <div className="px-6 py-16 text-center"><p className="font-heading text-xl font-semibold text-slate-950 dark:text-white">No services found</p><p className="mt-2 text-sm text-slate-500 dark:text-white/45">Try adjusting your search or filters.</p></div>
              ) : services.map((service) => (
                <article key={service.uuid} className="grid gap-4 px-5 py-5 text-sm text-slate-600 dark:text-white/65 lg:grid-cols-[minmax(0,1.5fr)_minmax(11rem,.8fr)_auto] lg:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><p className="truncate font-semibold text-slate-950 dark:text-white">{service.service_type_label}</p><span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", getServiceStatusClasses(service.status))}>{service.status_label}</span></div>
                    <p className="mt-1 truncate font-medium text-slate-900 dark:text-white/85">{service.user_name}</p><p className="truncate text-xs text-slate-500 dark:text-white/40">{service.user_email} · {service.order_number}</p>
                  </div>
                  <div><p className="font-semibold text-slate-900 dark:text-white/85">{service.currency} {Number(service.amount).toFixed(2)}</p><p className="mt-1 text-xs text-slate-500 dark:text-white/40">Requested {service.created_at_formatted}</p></div>
                  <div className="justify-self-start lg:justify-self-end"><ServiceRowActions service={service} onView={handleViewService} onRefresh={fetchServices} /></div>
                </article>
              ))}
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-200/90 dark:border-white/10 px-5 py-4 text-sm text-slate-500 dark:text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
                Showing {firstItem} to {lastItem} of {total} services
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
            </div>
            </div>
        </section>
        </div>

        <ServiceDetailsDrawer
            service={selectedService}
            loading={loadingSingleService}
            onClose={() => {
                setSelectedService(null);
                setLoadingSingleService(false);
            }}
        />
    </>
  );
}