import * as React from "react";
import { cn } from "@/lib/utils/utils";

type SectionSpacing = "sm" | "md" | "lg" | "xl";
type SectionTone = "default" | "muted" | "transparent";

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  spacing?: SectionSpacing;
  tone?: SectionTone;
  ariaLabelledBy?: string;
};

export function Section({
  className,
  children,
  spacing = "lg",
  tone = "default",
  ariaLabelledBy,
  ...props
}: SectionProps) {
  return (
    <section
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "relative w-full",
        spacing === "sm" && "py-10 md:py-12 lg:py-14",
        spacing === "md" && "py-12 md:py-16 lg:py-20",
        spacing === "lg" && "py-16 md:py-20 lg:py-24",
        spacing === "xl" && "py-20 md:py-24 lg:py-32",

        tone === "default" && "bg-background",
        tone === "muted" && "bg-muted/40",
        tone === "transparent" && "bg-transparent",

        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}