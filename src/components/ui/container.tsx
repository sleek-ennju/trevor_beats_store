import * as React from "react";
import { cn } from "@/lib/utils/utils";

type ContainerSize = "default" | "narrow" | "wide" | "full";

type ContainerProps = React.HTMLAttributes<HTMLDivElement> & {
  size?: ContainerSize;
};

export function Container({
  className,
  size = "default",
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 md:px-6 lg:px-8",
        size === "default" && "max-w-7xl",
        size === "narrow" && "max-w-5xl",
        size === "wide" && "max-w-360",
        size === "full" && "max-w-none",
        className
      )}
      {...props}
    />
  );
}