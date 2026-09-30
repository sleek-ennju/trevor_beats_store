"use client";

import { useEffect, useRef, useState } from "react";
import { Edit3, Eye, MoreVertical, Trash2 } from "lucide-react";

import {
  deleteAdminBlockedDate,
  type AdminBlockedDate,
} from "@/lib/api/admin-availability-api";
import { DeleteBlockedDateModal } from "./delete-blocked-date-modal";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { cn } from "@/lib/utils/utils";

type Props = {
  blockedDate: AdminBlockedDate;
  onEdit: (blockedDate: AdminBlockedDate) => void;
  onRefresh: () => Promise<void>;
};

export function BlockedDateRowActions({
  blockedDate,
  onEdit,
  onRefresh,
}: Props) {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [open, setOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const canManage = Boolean(blockedDate.uuid);

  const wrapperRef = useRef<HTMLDivElement | null>(null);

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

    if (!blockedDate.uuid) {
      showToast("This blocked date cannot be deleted yet. Missing UUID.");
      return;
    }

    try {
      setDeleting(true);

      const response = await deleteAdminBlockedDate(token, blockedDate.uuid);

      showToast(response.data.message || "Blocked date deleted successfully");

      setDeleteModalOpen(false);

      await onRefresh();
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : "Could not delete blocked date"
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
          aria-label={`Open actions for ${blockedDate.formatted_blocked_date}`}
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#07100b]/95 p-2 text-left shadow-2xl backdrop-blur-xl">
            <ActionButton
              icon={Eye}
              label="View date"
              onClick={() => {
                setOpen(false);
                showToast(blockedDate.reason || "No reason provided");
              }}
            />

           <ActionButton
                icon={Edit3}
                label="Edit date"
                disabled={!canManage}
                onClick={() => {
                    setOpen(false);
                    onEdit(blockedDate);
                }}
            />

            {!canManage && (
                <div className="px-3 py-2">
                    <p className="text-xs text-yellow-400">
                    Awaiting UUID from server
                    </p>
                </div>
            )}

            <div className="my-1 h-px bg-slate-100 dark:bg-white/10" />

           <ActionButton
                icon={Trash2}
                label="Delete date"
                danger
                disabled={!canManage}
                onClick={() => {
                    setOpen(false);
                    setDeleteModalOpen(true);
                }}
            />      
          </div>
        )}
      </div>

      <DeleteBlockedDateModal
        open={deleteModalOpen}
        dateLabel={blockedDate.formatted_blocked_date}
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
  disabled?: boolean;
};

function ActionButton({
  icon: Icon,
  label,
  onClick,
  danger = false,
  disabled = false,
}: ActionButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        danger
          ? "text-red-600 dark:text-red-300 hover:bg-red-500/10"
          : "text-slate-700 dark:text-white/70 hover:bg-slate-100 hover:text-primary dark:hover:bg-white/6",
        disabled &&
          "cursor-not-allowed opacity-40 hover:bg-transparent hover:text-inherit"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}