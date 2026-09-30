"use client";

import { useEffect, useRef, useState } from "react";
import { Ban, Eye, MoreVertical, Trash2 } from "lucide-react";

import {
  cancelAdminSessionService,
  deleteAdminSessionService,
  type AdminSessionService,
} from "@/lib/api/admin-services-api";

import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { cn } from "@/lib/utils/utils";

import { CancelServiceModal } from "./cancel-service-modal";
import { DeleteServiceModal } from "./delete-service-modal";

type ServiceRowActionsProps = {
  service: AdminSessionService;
  onView: (serviceUuid: string) => void;
  onRefresh: () => Promise<void>;
};

export function ServiceRowActions({
  service,
  onView,
  onRefresh,
}: ServiceRowActionsProps) {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [open, setOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [cancelling, setCancelling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const serviceLabel = `${service.service_type_label} • ${service.order_number}`;
  const canCancel = service.status !== "cancelled";
  const [cancelReason, setCancelReason] = useState("");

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

 const handleCancelService = async () => {
  if (!token || cancelling) return;

  if (!cancelReason.trim()) {
    showToast("Please enter a cancellation reason");
    return;
  }

  try {
    setCancelling(true);

    const response = await cancelAdminSessionService(token, service.uuid, {
      reason: cancelReason.trim(),
    });

    showToast(response.data.message || "Service cancelled successfully");

    setCancelModalOpen(false);
    setCancelReason("");

    await onRefresh();
  } catch (error: unknown) {
    showToast(
      error instanceof Error ? error.message : "Could not cancel service"
    );
  } finally {
    setCancelling(false);
  }
};

  const handleDeleteService = async () => {
    if (!token || deleting) return;

    try {
      setDeleting(true);

      const response = await deleteAdminSessionService(token, service.uuid);

      showToast(response.data.message || "Service deleted successfully");

      setDeleteModalOpen(false);

      await onRefresh();
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : "Could not delete service"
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
          aria-label={`Open actions for ${service.order_number}`}
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#07100b]/95 p-2 text-left shadow-2xl backdrop-blur-xl">
            <ActionButton
              icon={Eye}
              label="View details"
              onClick={() => {
                setOpen(false);
                onView(service.uuid);
              }}
            />

            <ActionButton
              icon={Ban}
              label={canCancel ? "Cancel service" : "Already cancelled"}
              disabled={!canCancel}
              onClick={() => {
                setOpen(false);
                setCancelModalOpen(true);
              }}
            />

            <div className="my-1 h-px bg-slate-100 dark:bg-white/10" />

            <ActionButton
              icon={Trash2}
              label="Delete service"
              danger
              onClick={() => {
                setOpen(false);
                setDeleteModalOpen(true);
              }}
            />
          </div>
        )}
      </div>

        <CancelServiceModal
            open={cancelModalOpen}
            serviceLabel={serviceLabel}
            reason={cancelReason}
            loading={cancelling}
            onReasonChange={setCancelReason}
            onClose={() => {
                if (cancelling) return;

                setCancelModalOpen(false);
                setCancelReason("");
            }}
            onConfirm={handleCancelService}
        />

        <DeleteServiceModal
            open={deleteModalOpen}
            serviceLabel={serviceLabel}
            loading={deleting}
            onClose={() => {
            if (deleting) return;
            setDeleteModalOpen(false);
            }}
            onConfirm={handleDeleteService}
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