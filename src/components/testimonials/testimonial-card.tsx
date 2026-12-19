import Image from "@/components/ui/smart-image";
import { cn } from "@/lib/utils/utils";

type TestimonialCardProps = {
  quote: string;
  name: string;
  role: string;
  imageSrc: string;
  className?: string;
};

export function TestimonialCard({
  quote,
  name,
  role,
  imageSrc,
  className,
}: TestimonialCardProps) {
  return (
    <article
      className={cn(
        "rounded-(--radius-4) border p-5 shadow-sm",
        "border-border bg-card text-foreground",
        "dark:border-white/8 dark:bg-secondary dark:text-white",
        className
      )}
    >
      <div className="mb-4 flex items-center gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-primary/80" />
        <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />
        <span className="h-1.5 w-1.5 rounded-full bg-primary/40" />
      </div>

      <p className="text-base leading-7 text-foreground/82 dark:text-white/90">
        “{quote}”
      </p>

      <div className="mt-5 flex items-center gap-3">
        <div className="relative h-11 w-11 overflow-hidden rounded-full border border-border dark:border-white/10">
          <Image
            src={imageSrc}
            alt={`${name} profile photo`}
            fill
            className="object-cover"
            sizes="44px"
          />
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.03em] text-foreground dark:text-white">
            {name}
          </h3>

          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground dark:text-white/55">
            {role}
          </p>
        </div>
      </div>
    </article>
  );
}