import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type ServiceCardProps = {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  className?: string;
};

export function ServiceCard({
  title,
  description,
  href,
  icon,
  className,
}: ServiceCardProps) {
  return (
    <Link
      href={href}
      aria-label={`Learn more about ${title}`}
      className={cn(
        "group flex h-full flex-col rounded-(--radius-4) p-6",
        "border border-black/8 bg-white",
        "dark:border-white/5 dark:bg-[#141414]",
        "transition-all duration-300 hover:-translate-y-1",
        "hover:border-primary/25 dark:hover:border-primary/30 hover:shadow-(--shadow-glow-sm)",
        className
      )}
    >
      <div className="flex h-full flex-col">
        <div className="text-foreground/90 mb-4">{icon}</div>

        <h3 className="mt-8 font-heading text-xl font-semibold text-foreground">
          {title}
        </h3>

        <p className="mt-4 text-body-sm text-muted-foreground">
          {description}
        </p>

        <div className="mt-auto flex items-center justify-end pt-8">
          <span className="inline-flex items-center gap-1 text-sm font-medium text-foreground transition-colors group-hover:text-primary">
            <span>Learn more</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}