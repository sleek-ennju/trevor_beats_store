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
    <article className="group rounded-[1.5rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:bg-white/[0.065]">
      <div className="flex items-start justify-between gap-4">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <Icon className="h-5 w-5" />
        </div>

        <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.05] text-white/35 transition-colors group-hover:text-primary">
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </div>

      <p className="mt-5 text-sm text-white/45">{title}</p>

      <h3 className="mt-2 font-heading text-3xl font-semibold text-white">
        {value}
      </h3>

      <p className="mt-3 text-xs leading-5 text-primary/85">{change}</p>
    </article>
  );
}