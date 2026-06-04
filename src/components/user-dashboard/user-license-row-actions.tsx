"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, MoreVertical } from "lucide-react";
// import { Download, Eye, Loader2, MoreVertical } from "lucide-react";

import type { UserLicenseRecord } from "@/lib/api/user-dashboard-api";
import { cn } from "@/lib/utils/utils";

type UserLicenseRowActionsProps = {
  license: UserLicenseRecord;
  onView: (licenseUuid: string) => void;
  onDownload: (licenseUuid: string) => void;
  downloading: boolean;
};

export function UserLicenseRowActions({
  license,
  onView,
//   onDownload,
//   downloading,
}: UserLicenseRowActionsProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const licenseUuid = license.license.uuid;
  const beatTitle = license.beat.title;
//   const canDownload = license.license.is_active;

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

  return (
    <div ref={wrapperRef} className="relative inline-flex justify-end">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:text-primary"
        aria-label={`Open actions for ${beatTitle}`}
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-2xl border border-border bg-card p-2 text-left shadow-2xl">
          <ActionButton
            icon={Eye}
            label="View license"
            onClick={() => {
              setOpen(false);
              onView(licenseUuid);
            }}
          />

          {/* <ActionButton
            icon={downloading ? Loader2 : Download}
            label={downloading ? "Preparing..." : "Download beat"}
            loading={downloading}
            muted={!canDownload}
            onClick={() => {
              if (!canDownload || downloading) return;

              setOpen(false);
              onDownload(licenseUuid);
            }}
          /> */}
        </div>
      )}
    </div>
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
      disabled={muted || loading}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        danger
          ? "text-red-500 hover:bg-red-500/10"
          : "text-muted-foreground hover:bg-muted hover:text-primary",
        muted && "cursor-not-allowed opacity-45",
        loading && "pointer-events-none"
      )}
    >
      <Icon className={cn("h-4 w-4", loading && "animate-spin")} />
      {label}
    </button>
  );
}