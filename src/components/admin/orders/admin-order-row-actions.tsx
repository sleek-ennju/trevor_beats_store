"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, MoreVertical, Trash2 } from "lucide-react";

import { deleteOrder, type AdminOrder } from "@/lib/api/admin-orders-api";
import { DeleteOrderModal } from "@/components/admin/orders/delete-order-modal";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { cn } from "@/lib/utils/utils";

type AdminOrderRowActionsProps = {
  order: AdminOrder;
  onView: (orderUuid: string) => void;
  onRefresh: () => Promise<void>;
};

export function AdminOrderRowActions({
  order,
  onView,
  onRefresh,
}: AdminOrderRowActionsProps) {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [open, setOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingOrder, setDeletingOrder] = useState(false);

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

  const handleDeleteOrder = async () => {
    if (!token || deletingOrder) return;

    try {
      setDeletingOrder(true);

      const response = await deleteOrder(token, order.uuid);

      showToast(response.data.message || "Order deleted successfully");

      setDeleteModalOpen(false);

      await onRefresh();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not delete order";

      showToast(message);
    } finally {
      setDeletingOrder(false);
    }
  };

  return (
    <>
      <div ref={wrapperRef} className="relative inline-flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary"
          aria-label={`Open actions for ${order.order_number}`}
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#07100b]/95 p-2 text-left shadow-2xl backdrop-blur-xl">
            <ActionButton
              icon={Eye}
              label="View order"
              onClick={() => {
                setOpen(false);
                onView(order.uuid);
              }}
            />

            <div className="my-1 h-px bg-slate-100 dark:bg-white/10" />

            <ActionButton
              icon={Trash2}
              label="Delete order"
              danger
              onClick={() => {
                setOpen(false);
                setDeleteModalOpen(true);
              }}
            />
          </div>
        )}
      </div>

      <DeleteOrderModal
        open={deleteModalOpen}
        orderNumber={order.order_number}
        loading={deletingOrder}
        onClose={() => {
          if (deletingOrder) return;

          setDeleteModalOpen(false);
        }}
        onConfirm={handleDeleteOrder}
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