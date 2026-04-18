import Link from "next/link";
import { TrevorLogo } from "@/components/loaders/trevor-logo";
import { cn } from "@/lib/utils/utils";

type BrandLockupProps = {
  className?: string;
};

export function BrandLockup({ className }: BrandLockupProps) {
  return (
    <Link
      href="/"
      aria-label="Trevor Beats home"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <TrevorLogo className="h-9 w-9 text-white md:h-10 md:w-10" />

      <div className="hidden leading-none sm:flex sm:flex-col">
        <span className="font-heading text-[0.82rem] font-semibold text-white">
          Trevor
        </span>
        <span className="font-heading text-[0.82rem] font-semibold text-white">
          Beats
        </span>
      </div>
    </Link>
  );
}