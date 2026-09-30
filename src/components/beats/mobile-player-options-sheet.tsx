"use client";

import { Link } from "@/i18n/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Heart, ListMusic, Share2, ShoppingBag, X } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import type { PreviewTrack } from "@/store/preview-player-store";

type MobilePlayerOptionsSheetProps = {
  open: boolean;
  track: PreviewTrack | null;
  hasSelectedLicense: boolean;
  onClose: () => void;
  onCopyLink: () => void;
  onShare: () => void;
  onSelectLicense: () => void;
  onFavoritePlaceholder: () => void;
};

export function MobilePlayerOptionsSheet({
  open,
  track,
  hasSelectedLicense,
  onClose,
  onCopyLink,
  onShare,
  onSelectLicense,
  onFavoritePlaceholder,
}: MobilePlayerOptionsSheetProps) {
  if (!track) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close player options overlay"
            className="fixed inset-0 z-89 bg-black/60 md:bg-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            drag="y"
            dragDirectionLock
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 600) {
                onClose();
              }
            }}
            className="fixed inset-x-0 bottom-0 z-[90] max-h-[88vh] overflow-y-auto rounded-t-3xl border-t border-border bg-background px-5 pb-8 pt-5 shadow-2xl md:inset-x-auto md:bottom-22 md:right-5 md:w-80 md:rounded-2xl md:border md:p-4"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mx-auto mb-5 h-1.5 w-12 cursor-grab rounded-full bg-muted-foreground/25 active:cursor-grabbing" />

            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Now playing</p>
                <h2 className="mt-1 max-w-65 truncate text-lg font-semibold text-foreground">
                  {track.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close player options"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              <OptionLink
                href={`/beats/${track.slug}`}
                icon={<ListMusic className="h-5 w-5" />}
                label="View beat details"
                onClick={onClose}
              />

              <OptionButton
                icon={<Share2 className="h-5 w-5" />}
                label="Share beat"
                onClick={onShare}
              />

              <OptionButton
                icon={<Copy className="h-5 w-5" />}
                label="Copy beat link"
                onClick={onCopyLink}
              />

              <OptionButton
                icon={<Heart className="h-5 w-5" />}
                label="Add to favorites"
                helper="Coming soon"
                onClick={onFavoritePlaceholder}
              />

              <OptionButton
                icon={<ShoppingBag className="h-5 w-5" />}
                label={hasSelectedLicense ? "Change license" : "Select license"}
                onClick={onSelectLicense}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

type OptionButtonProps = {
  icon: React.ReactNode;
  label: string;
  helper?: string;
  onClick: () => void;
};

function OptionButton({ icon, label, helper, onClick }: OptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-4 text-left",
        "transition-colors hover:bg-muted",
      )}
    >
      <span className="flex items-center gap-3 text-sm font-medium text-foreground">
        <span className="text-primary">{icon}</span>
        {label}
      </span>

      {helper && (
        <span className="text-xs text-muted-foreground">{helper}</span>
      )}
    </button>
  );
}

type OptionLinkProps = {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
};

function OptionLink({ href, icon, label, onClick }: OptionLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 text-sm font-medium text-foreground",
        "transition-colors hover:bg-muted",
      )}
    >
      <span className="text-primary">{icon}</span>
      {label}
    </Link>
  );
}
