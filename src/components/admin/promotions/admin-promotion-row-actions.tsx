"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, MoreVertical, Trash2 } from "lucide-react";

import {
  deleteAdminPromotion,
  type AdminPromotion,
} from "@/lib/api/admin-promotions-api";
import { DeletePromotionModal } from "@/components/admin/promotions/delete-promotion-modal";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { cn } from "@/lib/utils/utils";

type AdminPromotionRowActionsProps = {
  promotion: AdminPromotion;
  onView: (promotionUuid: string) => void;
  onRefresh: () => Promise<void>;
};

export function AdminPromotionRowActions({
  promotion,
  onView,
  onRefresh,
}: AdminPromotionRowActionsProps) {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [open, setOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingPromotion, setDeletingPromotion] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);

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

  const handleDeletePromotion = async () => {
    if (!token || deletingPromotion) return;

    try {
      setDeletingPromotion(true);

      const response = await deleteAdminPromotion(token, promotion.uuid);

      showToast(response.data.message || "Promotion deleted successfully");

      setDeleteModalOpen(false);

      await onRefresh();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not delete promotion";

      showToast(message);
    } finally {
      setDeletingPromotion(false);
    }
  };

  return (
    <>
      <div ref={wrapperRef} className="relative inline-flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary"
          aria-label={`Open actions for ${promotion.order_number}`}
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#07100b]/95 p-2 text-left shadow-2xl backdrop-blur-xl">
            <ActionButton
              icon={Eye}
              label="View promotion"
              onClick={() => {
                setOpen(false);
                onView(promotion.uuid);
              }}
            />

            <div className="my-1 h-px bg-slate-100 dark:bg-white/10" />

            <ActionButton
              icon={Trash2}
              label="Delete promotion"
              danger
              onClick={() => {
                setOpen(false);
                setDeleteModalOpen(true);
              }}
            />
          </div>
        )}
      </div>

      <DeletePromotionModal
        open={deleteModalOpen}
        promotionTitle={
          promotion.promotion_details.track_title || promotion.order_number
        }
        loading={deletingPromotion}
        onClose={() => {
          if (deletingPromotion) return;
          setDeleteModalOpen(false);
        }}
        onConfirm={handleDeletePromotion}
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