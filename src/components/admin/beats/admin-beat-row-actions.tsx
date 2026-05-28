"use client";

import { useEffect, useRef, useState } from "react";
import {
  Edit3,
  Eye,
  MoreVertical,
  Power,
  Star,
  Trash2,
} from "lucide-react";

import { Loader2 } from "lucide-react";

import { updateBeatFeaturedStatus, updateBeatStatus, deleteBeat } from "@/lib/api/admin-beats-api";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";


import { DeleteBeatModal } from "@/components/admin/beats/delete-beat-modal";

import { cn } from "@/lib/utils/utils";
import type { AdminBeat } from "@/lib/api/admin-beats-api";

type AdminBeatRowActionsProps = {
  beat: AdminBeat;
  onView: (beatUuid: string) => void;
  onRefresh: () => Promise<void>;
};

export function AdminBeatRowActions({
  beat,
  onView,
  onRefresh,
}: AdminBeatRowActionsProps) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement | null>(null);

    const token = useAdminAuthStore((state) => state.token);
    const showToast = useCartToastStore((state) => state.showToast);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deletingBeat, setDeletingBeat] = useState(false);

    const [togglingFeatured, setTogglingFeatured] = useState(false);

    useEffect(() => {
        const handlePointerDown = (event: MouseEvent) => {
        if (!wrapperRef.current) return;

        if (!wrapperRef.current.contains(event.target as Node)) {
            setOpen(false);
        }
        };

        document.addEventListener("mousedown", handlePointerDown);

        return () => {
        document.removeEventListener("mousedown", handlePointerDown);
        };
    }, []);

    const handleToggleFeatured = async () => {
        if (!token || togglingFeatured) return;

        try {
            setTogglingFeatured(true);

            const nextFeaturedState = beat.is_featured !== 1;

            const response = await updateBeatFeaturedStatus(
            token,
            beat.uuid,
            {
                is_featured: nextFeaturedState,
            }
            );

            showToast(
            response.data.message ||
                `Beat ${nextFeaturedState ? "featured" : "unfeatured"}`
            );

            await onRefresh();

            setOpen(false);
        } catch (error: unknown) {
            const message =
            error instanceof Error
                ? error.message
                : "Could not update featured status";

            showToast(message);
        } finally {
            setTogglingFeatured(false);
        }
    };

    const handleToggleStatus = async () => {
        if (!token || updatingStatus) return;

        try {
            setUpdatingStatus(true);

            const nextStatus =
            beat.status === "active"
                ? "deactivate"
                : "active";

            const response = await updateBeatStatus(
            token,
            beat.uuid,
            {
                status: nextStatus,
            }
            );

            showToast(
            response.data.message || "Beat status updated"
            );

            await onRefresh();

            setOpen(false);
        } catch (error: unknown) {
            const message =
            error instanceof Error
                ? error.message
                : "Could not update beat status";

            showToast(message);
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleDeleteBeat = async () => {
        if (!token || deletingBeat) return;

        try {
            setDeletingBeat(true);

            const response = await deleteBeat(
            token,
            beat.uuid
            );

            showToast(
            response.data.message || "Beat deleted successfully"
            );

            setDeleteModalOpen(false);

            await onRefresh();
        } catch (error: unknown) {
            const message =
            error instanceof Error
                ? error.message
                : "Could not delete beat";

            showToast(message);
        } finally {
            setDeletingBeat(false);
        }
    };

  return (
    <>
        <div ref={wrapperRef} className="relative inline-flex justify-end">
        <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/4 text-white/60 transition-colors hover:text-primary"
            aria-label={`Open actions for ${beat.title}`}
        >
            <MoreVertical className="h-4 w-4" />
        </button>

        {open && (
            <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-2xl border border-white/10 bg-[#07100b]/95 p-2 text-left shadow-2xl backdrop-blur-xl">
                <ActionButton
                    icon={Eye}
                    label="View beat"
                    onClick={() => {
                    setOpen(false);
                    onView(beat.uuid);
                    }}
                />

                <ActionButton
                    icon={Edit3}
                    label="Edit beat"
                    muted
                    onClick={() => setOpen(false)}
                />

                <ActionButton
                    icon={togglingFeatured ? Loader2 : Star}
                    label={
                        togglingFeatured
                        ? "Updating..."
                        : beat.is_featured === 1
                            ? "Unfeature beat"
                            : "Feature beat"
                    }
                    loading={togglingFeatured}
                    onClick={handleToggleFeatured}
                />

                <ActionButton
                    icon={updatingStatus ? Loader2 : Power}
                    label={
                        updatingStatus
                        ? "Updating..."
                        : beat.status === "active"
                            ? "Deactivate beat"
                            : "Activate beat"
                    }
                    loading={updatingStatus}
                    onClick={handleToggleStatus}
                />

            <div className="my-1 h-px bg-white/10" />

                <ActionButton
                    icon={Trash2}
                    label="Delete beat"
                    danger
                    onClick={() => {
                        setOpen(false);
                        setDeleteModalOpen(true);
                    }}
                />
            </div>
        )}
        </div>

        <DeleteBeatModal
            open={deleteModalOpen}
            beatTitle={beat.title}
            loading={deletingBeat}
            onClose={() => {
                if (deletingBeat) return;

                setDeleteModalOpen(false);
            }}
            onConfirm={handleDeleteBeat}
        />
    </>
  );
}

type ActionButtonProps = {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  danger?: boolean;
  muted?: boolean;
  loading?: boolean;
};

function ActionButton({
  icon: Icon,
  label,
  onClick,
  danger = false,
  muted = false,
  loading = false,
}: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={muted}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        danger
          ? "text-red-300 hover:bg-red-500/10"
          : "text-white/70 hover:bg-white/6 hover:text-primary",
        muted && "cursor-not-allowed opacity-45",
        loading && "pointer-events-none"
      )}
    >
        <Icon
            className={cn(
                "h-4 w-4",
                loading && "animate-spin"
            )}
        />
        {label}
    </button>
  );
}