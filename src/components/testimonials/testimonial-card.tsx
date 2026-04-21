import Image from "next/image";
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
        "rounded-(--radius-4) border border-white/6 bg-[#141414] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.18)]",
        className
      )}
    >
      <div className="mb-4 flex items-center gap-1 text-white/80">
        <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
      </div>

      <p className="text-base leading-7 text-white/90">
        “{quote}”
      </p>

      <div className="mt-5 flex items-center gap-3">
        <div className="relative h-11 w-11 overflow-hidden rounded-full">
          <Image
            src={imageSrc}
            alt={`${name} profile photo`}
            fill
            className="object-cover"
            sizes="44px"
          />
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.03em] text-white">
            {name}
          </h3>
          <p className="text-xs uppercase tracking-[0.08em] text-white/55">
            {role}
          </p>
        </div>
      </div>
    </article>
  );
}