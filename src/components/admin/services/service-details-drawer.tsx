"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
//   Clock,
  Copy,
  FileAudio,
  Loader2,
  Music2,
  ReceiptText,
  User,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import type { AdminSingleSessionService } from "@/lib/api/admin-services-api";
import { useCartToastStore } from "@/store/cart-toast-store";

type ServiceDetailsDrawerProps = {
  service: AdminSingleSessionService | null;
  loading: boolean;
  onClose: () => void;
};

function formatMoney(value: number, currency: string) {
  return `${currency} ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getStatusStyles(status: string) {
  if (status === "paid") return "bg-primary text-white";
  if (status === "pending_payment") return "bg-yellow-500 text-black";
  if (status === "completed") return "bg-blue-500 text-slate-950 dark:text-white";
  if (status === "cancelled") return "bg-red-500 text-slate-950 dark:text-white";
  if (status === "failed") return "bg-red-500 text-slate-950 dark:text-white";

  return "bg-slate-100 dark:bg-white/10 text-slate-950 dark:text-white";
}

export function ServiceDetailsDrawer({
  service,
  loading,
  onClose,
}: ServiceDetailsDrawerProps) {
  const showToast = useCartToastStore((state) => state.showToast);

  const handleCopyEmail = async () => {
    if (!service?.user_email) return;

    await navigator.clipboard.writeText(service.user_email);
    showToast("Customer email copied");
  };

  return (
    <AnimatePresence>
      {(service || loading) && (
        <>
          <motion.button
            type="button"
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close service details overlay"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-90 flex h-dvh w-full max-w-2xl flex-col border-l border-slate-200/90 dark:border-white/10 bg-white/95 shadow-2xl backdrop-blur-2xl dark:bg-[#07100b]/95"
          >
            <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <Music2 className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                    Service Details
                  </h2>

                  <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                    {service?.order_number ?? "Loading service..."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-50"
                aria-label="Close service details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              {loading ? (
                <div className="flex min-h-112 items-center justify-center">
                  <div className="flex flex-col items-center gap-4 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-slate-500 dark:text-white/45">
                      Loading service details...
                    </p>
                  </div>
                </div>
              ) : service ? (
                <div className="space-y-8">
                  <section>
                    <SectionTitle icon={User} title="Customer Information" />

                    <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
                      <h4 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                        {service.user_name}
                      </h4>

                      <p className="mt-2 text-sm text-slate-500 dark:text-white/45">
                        {service.user_email}
                      </p>

                      {service.user_phone && (
                        <p className="mt-1 text-sm text-slate-400 dark:text-white/35">
                          {service.user_phone}
                        </p>
                      )}
                    </div>
                  </section>

                  <section>
                    <SectionTitle icon={ReceiptText} title="Order Summary" />

                    <div className="rounded-3xl border border-primary/20 bg-primary/10 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-sm text-slate-600 dark:text-white/55">Amount</span>

                        <span className="font-heading text-3xl font-semibold text-primary">
                          {formatMoney(service.amount, service.currency)}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <InfoPill label="Order" value={service.order_number} />
                        <InfoPill
                          label="Service"
                          value={service.service_type_label}
                        />
                        <InfoPill
                          label="Paid At"
                          value={service.paid_at ?? "Not paid yet"}
                        />
                        <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-3">
                          <p className="text-[0.65rem] uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
                            Status
                          </p>

                          <span
                            className={cn(
                              "mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                              getStatusStyles(service.status)
                            )}
                          >
                            {service.status_label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </section>

                  {service.service_type === "bookings" && (
                    <BookingDetails service={service} />
                  )}

                  {service.service_type === "songwriting" && (
                    <SongwritingDetails service={service} />
                  )}

                  {service.service_type === "mix_mastering" && (
                    <MixMasteringDetails service={service} />
                  )}

                  {service.admin_notes && (
                    <section>
                      <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
                          Admin Notes
                        </p>

                        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-white/65">
                          {service.admin_notes}
                        </p>
                      </div>
                    </section>
                  )}
                </div>
              ) : null}
            </div>

            <div className="border-t border-slate-200/90 dark:border-white/10 px-6 py-5">
              <button
                type="button"
                disabled={!service?.user_email || loading}
                onClick={() => void handleCopyEmail()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-5 py-4 text-sm font-semibold text-slate-700 dark:text-white/70 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-50"
              >
                <Copy className="h-4 w-4" />
                Copy Customer Email
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function BookingDetails({ service }: { service: AdminSingleSessionService }) {
  const metadata = service.metadata as Record<string, unknown>;

  return (
    <section>
      <SectionTitle icon={CalendarDays} title="Studio Booking Details" />

      <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoPill
            label="Session Type"
            value={String(metadata.session_type ?? "N/A")}
          />
          <InfoPill
            label="Selected Date"
            value={String(metadata.selected_date ?? "N/A")}
          />
          <InfoPill
            label="Start Time"
            value={String(metadata.selected_time ?? "N/A")}
          />
          <InfoPill
            label="End Time"
            value={String(metadata.end_time ?? "N/A")}
          />
          <InfoPill
            label="Duration"
            value={`${String(metadata.duration ?? "N/A")} hour(s)`}
          />
        </div>

        <LongText
          label="Customer Notes"
          value={String(metadata.notes ?? service.user_notes ?? "No notes provided.")}
        />
      </div>
    </section>
  );
}

function SongwritingDetails({
  service,
}: {
  service: AdminSingleSessionService;
}) {
  return (
    <section>
      <SectionTitle icon={Music2} title="Songwriting Details" />

      <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
        <InfoPill
          label="Number of Songs"
          value={service.songwriting_details?.number_of_songs ?? "N/A"}
        />
      </div>
    </section>
  );
}

function MixMasteringDetails({
  service,
}: {
  service: AdminSingleSessionService;
}) {
  const details = service.mix_mastering_details;

  return (
    <section>
      <SectionTitle icon={FileAudio} title="Mix & Mastering Details" />

      <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
            <InfoPill
                label="Backup Needed"
                value={details?.backup_needed ?? "N/A"}
            />

            {details?.mix_file ? (
                <a
                href={details.mix_file.replaceAll("\\/", "/")}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-primary/20 bg-primary/10 p-3 transition-colors hover:bg-primary/15"
                >
                <p className="truncate text-[0.65rem] uppercase tracking-[0.16em] text-primary/80">
                    Uploaded Stems
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-primary">
                    Open uploaded file
                </p>
                </a>
            ) : (
                <InfoPill label="Uploaded Stems" value="No file uploaded" />
            )}

            <InfoPill
                label="Submitted At"
                value={details?.submitted_at ?? "N/A"}
            />
        </div>

        <LongText
          label="Customer Message"
          value={
            details?.customer_message ??
            service.user_notes ??
            "No message provided."
          }
        />
      </div>
    </section>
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
    <div className="mb-4 flex items-center gap-2">
      <Icon className="h-4 w-4 text-primary" />
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
        {title}
      </h3>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-3">
      <p className="truncate text-[0.65rem] uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
        {label}
      </p>

      <p title={value} className="mt-1 max-w-full truncate text-sm font-semibold text-slate-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}

function LongText({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-4 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
        {label}
      </p>

      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-white/65">{value}</p>
    </div>
  );
}


