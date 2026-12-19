import Image from "@/components/ui/smart-image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/utils";

type CategoryCardProps = {
  title: string;
  beatCount: number;
  imageSrc: string;
  href: string;
  className?: string;
};

export function CategoryCard({
  title,
  beatCount,
  imageSrc,
  href,
  className,
}: CategoryCardProps) {
  return (
    <Link
      href={href}
      aria-label={`Browse ${title} beats`}
      className={cn(
        "group relative block overflow-hidden rounded-(--radius-4) border border-border/60",
        "transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-(--shadow-glow-sm)",
        className,
      )}
    >
      <div className="relative aspect-1.75/1 overflow-hidden">
        <Image
          src={imageSrc}
          alt={`${title} category cover`}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-black/0" />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-4">
        <h3 className="font-heading text-base font-semibold text-white md:text-lg">
          {title}
        </h3>

        <p className="mt-1 text-xs text-white/75 md:text-sm">
          {beatCount} Beats available
        </p>
      </div>
    </Link>
  );
}
