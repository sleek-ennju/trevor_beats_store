import { cn } from "@/lib/utils/utils";

type BeatInfoCardProps = {
  genre: string;
  duration: string;
  musicalKey: string;
  tempo: string;
  className?: string;
};

export function BeatInfoCard({
  genre,
  duration,
  musicalKey,
  tempo,
  className,
}: BeatInfoCardProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-(--radius-4) border border-border bg-card/80",
        className
      )}
    >
      <div className="border-b border-border bg-card px-5 py-4">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          General Info
        </h2>
      </div>

      <div className="space-y-5 px-5 py-5">
        <div>
          <h3 className="text-sm font-medium text-foreground">Genre</h3>
          <p className="mt-2 text-lg text-primary">{genre}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-foreground">Duration</h3>
          <p className="mt-2 text-lg text-foreground">{duration}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-foreground">Key</h3>
          <p className="mt-2 text-lg text-foreground">{musicalKey}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-foreground">Tempo</h3>
          <p className="mt-2 text-lg text-foreground">{tempo}</p>
        </div>
      </div>
    </section>
  );
}