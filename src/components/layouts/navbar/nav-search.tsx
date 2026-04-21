import { Search } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type NavSearchProps = {
  className?: string;
};

export function NavSearch({ className }: NavSearchProps) {
  return (
    <div className={cn("relative w-full max-w-60 xl:max-w-64", className)}>
      <label htmlFor="nav-search" className="sr-only">
        Search for beats
      </label>

      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />

      <input
        id="nav-search"
        type="search"
        placeholder="What beat do you want today?"
        className={cn(
          "h-11 w-full rounded-(--radius-4) border border-border bg-muted/80",
          "pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground",
          "outline-none transition-colors",
          "focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
        )}
      />
    </div>
  );
}