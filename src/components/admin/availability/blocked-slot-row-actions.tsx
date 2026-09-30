"use client";

import { useEffect, useRef, useState } from "react";
import { Edit3, Eye, MoreVertical, Trash2 } from "lucide-react";

import {
  deleteAdminBlockedSlot,
  type AdminBlockedSlot,
} from "@/lib/api/admin-availability-api";
import { DeleteBlockedSlotModal } from "./delete-blocked-slot-modal";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { cn } from "@/lib/utils/utils";

type Props = {
  blockedSlot: AdminBlockedSlot;
  onEdit: (blockedSlot: AdminBlockedSlot) => void;
  onRefresh: () => Promise<void>;
};

export function BlockedSlotRowActions({
  blockedSlot,
  onEdit,
  onRefresh,
}: Props) {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [open, setOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const slotLabel = `${blockedSlot.formatted_blocked_date} • ${blockedSlot.start_time} - ${blockedSlot.end_time}`;

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current) return;

      if (!wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const handleDelete = async () => {
    if (!token || deleting) return;

    try {
      setDeleting(true);

      const response = await deleteAdminBlockedSlot(token, blockedSlot.uuid);

      showToast(response.data.message || "Blocked slot deleted successfully");

      setDeleteModalOpen(false);

      await onRefresh();
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : "Could not delete blocked slot"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div ref={wrapperRef} className="relative inline-flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary"
          aria-label={`Open actions for ${slotLabel}`}
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#07100b]/95 p-2 text-left shadow-2xl backdrop-blur-xl">
            <ActionButton
              icon={Eye}
              label="View slot"
              onClick={() => {
                setOpen(false);
                showToast(blockedSlot.reason || "No reason provided");
              }}
            />

            <ActionButton
              icon={Edit3}
              label="Edit slot"
              onClick={() => {
                setOpen(false);
                onEdit(blockedSlot);
              }}
            />

            <div className="my-1 h-px bg-slate-100 dark:bg-white/10" />

            <ActionButton
              icon={Trash2}
              label="Delete slot"
              danger
              onClick={() => {
                setOpen(false);
                setDeleteModalOpen(true);
              }}
            />
          </div>
        )}
      </div>

      <DeleteBlockedSlotModal
        open={deleteModalOpen}
        slotLabel={slotLabel}
        loading={deleting}
        onClose={() => {
          if (deleting) return;
          setDeleteModalOpen(false);
        }}
        onConfirm={handleDelete}
      />
    </>
  );
}

type ActionButtonProps = {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  danger?: boolean;
};

function ActionButton({
  icon: Icon,
  label,
  onClick,
  danger = false,
}: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        danger
          ? "text-red-600 dark:text-red-300 hover:bg-red-500/10"
          : "text-slate-700 dark:text-white/70 hover:bg-slate-100 hover:text-primary dark:hover:bg-white/6"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}