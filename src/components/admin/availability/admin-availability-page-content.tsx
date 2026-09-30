"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Plus } from "lucide-react";

import {
    createAdminBlockedDate,
    createAdminBlockedSlot,
    updateAdminBlockedDate,
    updateAdminBlockedSlot,
    getAdminBlockedDates,
    getAdminBlockedSlots,
  type AdminBlockedDate,
  type AdminBlockedSlot,
} from "@/lib/api/admin-availability-api";

import { CreateBlockedDateModal } from "./create-blocked-date-modal";
import { CreateBlockedSlotModal } from "./create-blocked-slot-modal";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

import { AdminAvailabilityTabs } from "./admin-availability-tabs";
import { BlockedDatesTable } from "./blocked-dates-table";
import { BlockedSlotsTable } from "./blocked-slots-table";
import { EditBlockedDateModal } from "./edit-blocked-date-modal";
import { EditBlockedSlotModal } from "./edit-blocked-slot-modal";

const DEFAULT_LIMIT = 5;

type AvailabilityTab = "dates" | "slots";

function normalizeTime(value: string) {
  if (!value) return "";

  return value.length === 5 ? `${value}:00` : value;
}

export function AdminAvailabilityPageContent() {
    const token = useAdminAuthStore((state) => state.token);
    const showToast = useCartToastStore((state) => state.showToast);

    const [activeTab, setActiveTab] = useState<AvailabilityTab>("dates");

    const [blockedDates, setBlockedDates] = useState<AdminBlockedDate[]>([]);
    const [blockedSlots, setBlockedSlots] = useState<AdminBlockedSlot[]>([]);

    const [createDateModalOpen, setCreateDateModalOpen] = useState(false);
    const [createSlotModalOpen, setCreateSlotModalOpen] = useState(false);
    const [creating, setCreating] = useState(false);

    const [editingDateUuid, setEditingDateUuid] = useState<string | null>(null);
    const [editingSlotUuid, setEditingSlotUuid] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);

    const [editDateForm, setEditDateForm] = useState({
    blocked_date: "",
    reason: "",
    });

    const [editSlotForm, setEditSlotForm] = useState({
    blocked_date: "",
    start_time: "",
    end_time: "",
    });

    const [dateForm, setDateForm] = useState({
        blocked_date: "",
        reason: "",
    });

    const [slotForm, setSlotForm] = useState({
        blocked_date: "",
        start_time: "",
        end_time: "",
        reason: "",
    });

    const [loading, setLoading] = useState(true);

    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(DEFAULT_LIMIT);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const fetchAvailability = useCallback(async () => {
        if (!token) return;

        try {
        setLoading(true);

        if (activeTab === "dates") {
            const response = await getAdminBlockedDates(token, {
            page,
            limit,
            date_from: dateFrom || undefined,
            date_to: dateTo || undefined,
            });

            setBlockedDates(response.data.data);
            setTotal(response.data.pagination.total);
            setTotalPages(response.data.pagination.total_pages);
            return;
        }

        const response = await getAdminBlockedSlots(token, {
            page,
            limit,
            date_from: dateFrom || undefined,
            date_to: dateTo || undefined,
        });

        setBlockedSlots(response.data.data);
        setTotal(response.data.pagination.total);
        setTotalPages(response.data.pagination.total_pages);
        } catch (error: unknown) {
        const message =
            error instanceof Error ? error.message : "Could not load availability";

        showToast(message);
        } finally {
        setLoading(false);
        }
    }, [token, activeTab, page, limit, dateFrom, dateTo, showToast]);

    useEffect(() => {
        void fetchAvailability();
    }, [fetchAvailability]);

    const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
    const lastItem = Math.min(page * limit, total);

    const handleCreateBlockedDate = async () => {
        if (!token) return showToast("Please login again");

        if (!dateForm.blocked_date) {
            return showToast("Please select a blocked date");
        }

        if (!dateForm.reason.trim()) {
            return showToast("Please enter a reason");
        }

        try {
            setCreating(true);

            const response = await createAdminBlockedDate(token, {
            blocked_date: dateForm.blocked_date,
            reason: dateForm.reason,
            });

            showToast(response.data.message || "Blocked date created successfully");

            setCreateDateModalOpen(false);
            setDateForm({ blocked_date: "", reason: "" });

            await fetchAvailability();
        } catch (error: unknown) {
            showToast(
            error instanceof Error ? error.message : "Could not create blocked date"
            );
        } finally {
            setCreating(false);
        }
    };

    const handleCreateBlockedSlot = async () => {
        if (!token) return showToast("Please login again");

        if (!slotForm.blocked_date) {
            return showToast("Please select a blocked date");
        }

        if (!slotForm.start_time) {
            return showToast("Please select a start time");
        }

        if (!slotForm.end_time) {
            return showToast("Please select an end time");
        }

        if (!slotForm.reason.trim()) {
            return showToast("Please enter a reason");
        }

        try {
            setCreating(true);

            const response = await createAdminBlockedSlot(token, {
            blocked_date: slotForm.blocked_date,
            start_time: normalizeTime(slotForm.start_time),
            end_time: normalizeTime(slotForm.end_time),
            reason: slotForm.reason,
            });

            showToast(response.data.message || "Blocked slot created successfully");

            setCreateSlotModalOpen(false);
            setSlotForm({
            blocked_date: "",
            start_time: "",
            end_time: "",
            reason: "",
            });

            await fetchAvailability();
        } catch (error: unknown) {
            showToast(
            error instanceof Error ? error.message : "Could not create blocked slot"
            );
        } finally {
            setCreating(false);
        }
    };

    const handleOpenEditDate = (blockedDate: AdminBlockedDate) => {
        if (!blockedDate.uuid) {
            showToast("This blocked date cannot be edited yet. Missing UUID.");
            return;
        }

        setEditingDateUuid(blockedDate.uuid);
        setEditDateForm({
            blocked_date: blockedDate.blocked_date,
            reason: blockedDate.reason,
        });
    };

    const handleOpenEditSlot = (blockedSlot: AdminBlockedSlot) => {
        setEditingSlotUuid(blockedSlot.uuid);
        setEditSlotForm({
            blocked_date: blockedSlot.blocked_date,
            start_time: blockedSlot.start_time.slice(0, 5),
            end_time: blockedSlot.end_time.slice(0, 5),
        });
    };

    const handleUpdateBlockedDate = async () => {
        if (!token) return showToast("Please login again");
        if (!editingDateUuid) return showToast("No blocked date selected");
        if (!editDateForm.blocked_date) return showToast("Please select a date");
        if (!editDateForm.reason.trim()) return showToast("Please enter a reason");

        try {
            setEditing(true);

            const response = await updateAdminBlockedDate(token, editingDateUuid, {
            blocked_date: editDateForm.blocked_date,
            reason: editDateForm.reason,
            });

            showToast(response.data.message || "Blocked date updated successfully");

            setEditingDateUuid(null);
            setEditDateForm({ blocked_date: "", reason: "" });

            await fetchAvailability();
        } catch (error: unknown) {
            showToast(
            error instanceof Error ? error.message : "Could not update blocked date"
            );
        } finally {
            setEditing(false);
        }
    };

    const handleUpdateBlockedSlot = async () => {
        if (!token) return showToast("Please login again");
        if (!editingSlotUuid) return showToast("No blocked slot selected");
        if (!editSlotForm.blocked_date) return showToast("Please select a date");
        if (!editSlotForm.start_time) return showToast("Please select start time");
        if (!editSlotForm.end_time) return showToast("Please select end time");

        try {
            setEditing(true);

            const response = await updateAdminBlockedSlot(token, editingSlotUuid, {
            start_time: normalizeTime(editSlotForm.start_time),
            end_time: normalizeTime(editSlotForm.end_time),
            });

            showToast(response.data.message || "Blocked slot updated successfully");

            setEditingSlotUuid(null);
            setEditSlotForm({
            blocked_date: "",
            start_time: "",
            end_time: "",
            });

            await fetchAvailability();
        } catch (error: unknown) {
            showToast(
            error instanceof Error ? error.message : "Could not update blocked slot"
            );
        } finally {
            setEditing(false);
        }
    };

  return (
    <>
        <div className="space-y-6 pb-10">
        <section className="flex flex-col justify-between gap-5 rounded-4xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-6 backdrop-blur-xl lg:flex-row lg:items-end">
            <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                Studio Availability
            </p>

            <h1 className="mt-3 font-heading text-3xl font-semibold text-slate-950 dark:text-white md:text-4xl">
                Availability Management
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-white/55">
                Block unavailable dates or time slots so customers cannot book
                studio sessions during those periods.
            </p>
            </div>

            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
            <CalendarDays className="h-6 w-6" />
            </div>
        </section>

        <section className="overflow-visible rounded-[1.75rem] border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 backdrop-blur-xl">
            <div className="flex flex-col gap-4 border-b border-slate-200/90 dark:border-white/10 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
            <AdminAvailabilityTabs
                activeTab={activeTab}
                onChange={(tab) => {
                setActiveTab(tab);
                setPage(1);
                }}
            />

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="grid gap-3 sm:grid-cols-2">
                <input
                    type="date"
                    value={dateFrom}
                    onChange={(event) => {
                    setDateFrom(event.target.value);
                    setPage(1);
                    }}
                    className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
                />

                <input
                    type="date"
                    value={dateTo}
                    onChange={(event) => {
                    setDateTo(event.target.value);
                    setPage(1);
                    }}
                    className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
                />
                </div>

                <button
                    type="button"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                    onClick={() => {
                        if (activeTab === "dates") {
                            setCreateDateModalOpen(true);
                            return;
                        }

                        setCreateSlotModalOpen(true);
                    }}
                >
                <Plus className="h-4 w-4" />
                {activeTab === "dates" ? "Block Date" : "Block Slot"}
                </button>
            </div>
            </div>

            {activeTab === "dates" ? (
            <BlockedDatesTable
                dates={blockedDates}
                loading={loading}
                onEdit={handleOpenEditDate}
                onRefresh={fetchAvailability}
            />
            ) : (
            <BlockedSlotsTable
                slots={blockedSlots}
                loading={loading}
                onEdit={handleOpenEditSlot}
                onRefresh={fetchAvailability}
            />
            )}

            <div className="flex flex-col gap-4 border-t border-slate-200/90 dark:border-white/10 px-5 py-4 text-sm text-slate-500 dark:text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
                Showing {firstItem} to {lastItem} of {total}{" "}
                {activeTab === "dates" ? "blocked dates" : "blocked slots"}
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
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-2 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                >
                Next
                </button>
            </div>
            </div>
        </section>
        </div>

        <CreateBlockedDateModal
            open={createDateModalOpen}
            date={dateForm.blocked_date}
            reason={dateForm.reason}
            loading={creating}
            onDateChange={(value) =>
                setDateForm((prev) => ({
                ...prev,
                blocked_date: value,
                }))
            }
            onReasonChange={(value) =>
                setDateForm((prev) => ({
                ...prev,
                reason: value,
                }))
            }
            onClose={() => {
                if (creating) return;

                setCreateDateModalOpen(false);
            }}
            onSubmit={() => void handleCreateBlockedDate()}
        />

        <CreateBlockedSlotModal
            open={createSlotModalOpen}
            date={slotForm.blocked_date}
            startTime={slotForm.start_time}
            endTime={slotForm.end_time}
            reason={slotForm.reason}
            loading={creating}
            onDateChange={(value) =>
                setSlotForm((prev) => ({
                ...prev,
                blocked_date: value,
                }))
            }
            onStartTimeChange={(value) =>
                setSlotForm((prev) => ({
                ...prev,
                start_time: value,
                }))
            }
            onEndTimeChange={(value) =>
                setSlotForm((prev) => ({
                ...prev,
                end_time: value,
                }))
            }
            onReasonChange={(value) =>
                setSlotForm((prev) => ({
                ...prev,
                reason: value,
                }))
            }
            onClose={() => {
                if (creating) return;

                setCreateSlotModalOpen(false);
            }}
            onSubmit={() => void handleCreateBlockedSlot()}
        />

        <EditBlockedDateModal
            open={Boolean(editingDateUuid)}
            date={editDateForm.blocked_date}
            reason={editDateForm.reason}
            loading={editing}
            onDateChange={(value) =>
                setEditDateForm((prev) => ({
                ...prev,
                blocked_date: value,
                }))
            }
            onReasonChange={(value) =>
                setEditDateForm((prev) => ({
                ...prev,
                reason: value,
                }))
            }
            onClose={() => {
                if (editing) return;

                setEditingDateUuid(null);
            }}
            onSubmit={() => void handleUpdateBlockedDate()}
        />

        <EditBlockedSlotModal
            open={Boolean(editingSlotUuid)}
            date={editSlotForm.blocked_date}
            startTime={editSlotForm.start_time}
            endTime={editSlotForm.end_time}
            loading={editing}
            onDateChange={(value) =>
                setEditSlotForm((prev) => ({
                ...prev,
                blocked_date: value,
                }))
            }
            onStartTimeChange={(value) =>
                setEditSlotForm((prev) => ({
                ...prev,
                start_time: value,
                }))
            }
            onEndTimeChange={(value) =>
                setEditSlotForm((prev) => ({
                ...prev,
                end_time: value,
                }))
            }
            onClose={() => {
                if (editing) return;

                setEditingSlotUuid(null);
            }}
            onSubmit={() => void handleUpdateBlockedSlot()}
        />
    </>
  );
}
