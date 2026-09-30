"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Edit3,
  Eye,
  Loader2,
  MoreVertical,
  Power,
  Star,
  Trash2,
} from "lucide-react";

import {
  deleteBeat,
  updateBeatFeaturedStatus,
  updateBeatStatus,
} from "@/lib/api/admin-beats-api";
import type { AdminBeat } from "@/lib/api/admin-beats-api";

import { DeleteBeatModal } from "@/components/admin/beats/delete-beat-modal";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { cn } from "@/lib/utils/utils";

type AdminBeatRowActionsProps = {
  beat: AdminBeat;
  onView: (beatUuid: string) => void;
  onEdit: (beatUuid: string) => void;
  onRefresh: () => Promise<void>;
  showPrimaryActions?: boolean;
};

export function AdminBeatRowActions({
  beat,
  onView,
  onEdit,
  onRefresh,
  showPrimaryActions = true,
}: AdminBeatRowActionsProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingBeat, setDeletingBeat] = useState(false);
  const [togglingFeatured, setTogglingFeatured] = useState(false);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        !wrapperRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  useLayoutEffect(() => {
    if (!open) return;

    const updateMenuPosition = () => {
      const button = buttonRef.current;
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const menuWidth = menuRef.current?.offsetWidth ?? 208;
      const menuHeight = menuRef.current?.offsetHeight ?? 190;
      const viewportPadding = 12;
      const gap = 8;

      const fitsBelow =
        rect.bottom + gap + menuHeight <= window.innerHeight - viewportPadding;

      const top = fitsBelow
        ? rect.bottom + gap
        : Math.max(viewportPadding, rect.top - gap - menuHeight);

      const left = Math.min(
        window.innerWidth - menuWidth - viewportPadding,
        Math.max(viewportPadding, rect.right - menuWidth)
      );

      setMenuPosition((current) =>
        current?.top === top && current.left === left
          ? current
          : { top, left }
      );
    };

    updateMenuPosition();
    const frame = window.requestAnimationFrame(updateMenuPosition);

    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, {
      capture: true,
      passive: true,
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [open]);

  const handleToggleFeatured = async () => {
    if (!token || togglingFeatured) return;

    try {
      setTogglingFeatured(true);

      const nextFeaturedState = beat.is_featured !== 1;

      const response = await updateBeatFeaturedStatus(token, beat.uuid, {
        is_featured: nextFeaturedState,
      });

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

      const nextStatus = beat.status === "active" ? "deactivate" : "active";

      const response = await updateBeatStatus(token, beat.uuid, {
        status: nextStatus,
      });

      showToast(response.data.message || "Beat status updated");

      await onRefresh();

      setOpen(false);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not update beat status";

      showToast(message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteBeat = async () => {
    if (!token || deletingBeat) return;

    try {
      setDeletingBeat(true);

      const response = await deleteBeat(token, beat.uuid);

      showToast(response.data.message || "Beat deleted successfully");

      setDeleteModalOpen(false);

      await onRefresh();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not delete beat";

      showToast(message);
    } finally {
      setDeletingBeat(false);
    }
  };

  return (
    <>
      <div ref={wrapperRef} className="relative inline-flex justify-end">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary"
          aria-label={`Open actions for ${beat.title}`}
          aria-expanded={open}
          aria-haspopup="menu"
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {open && menuPosition && createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: menuPosition.top, left: menuPosition.left }}
            className="fixed z-110 w-52 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#07100b]/95 p-2 text-left shadow-2xl backdrop-blur-xl"
          >
            {showPrimaryActions && (
              <>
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
                  onClick={() => {
                    setOpen(false);
                    onEdit(beat.uuid);
                  }}
                />
              </>
            )}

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

            <div className="my-1 h-px bg-slate-100 dark:bg-white/10" />

            <ActionButton
              icon={Trash2}
              label="Delete beat"
              danger
              onClick={() => {
                setOpen(false);
                setDeleteModalOpen(true);
              }}
            />
          </div>,
          document.body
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
      role="menuitem"
      onClick={onClick}
      disabled={muted}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        danger
          ? "text-red-600 dark:text-red-300 hover:bg-red-500/10"
          : "text-slate-700 dark:text-white/70 hover:bg-slate-100 hover:text-primary dark:hover:bg-white/6",
        muted && "cursor-not-allowed opacity-45",
        loading && "pointer-events-none"
      )}
    >
      <Icon className={cn("h-4 w-4", loading && "animate-spin")} />
      {label}
    </button>
  );
}
