import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

type AdminStatCardProps = {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
};

export function AdminStatCard({
  title,
  value,
  change,
  icon: Icon,
}: AdminStatCardProps) {
  return (
    <article className="group min-w-0 rounded-[1.5rem] border border-slate-200/90 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_48px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.045] dark:shadow-none dark:hover:border-primary/35 dark:hover:bg-white/[0.065]">
      <div className="flex items-start justify-between gap-4">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <Icon className="h-5 w-5" />
        </div>

        <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-colors group-hover:text-primary dark:bg-white/[0.05] dark:text-white/35">
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </div>

      <p className="mt-5 text-sm text-slate-500 dark:text-white/45">{title}</p>

      <h3 className="mt-2 font-heading text-3xl font-semibold text-slate-950 dark:text-white">
        {value}
      </h3>

      <p className="mt-3 text-xs leading-5 text-primary/85">{change}</p>
    </article>
  );
}
