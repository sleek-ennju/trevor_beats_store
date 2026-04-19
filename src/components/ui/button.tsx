"use client";

import * as React from "react";
import { cn } from "@/lib/utils/utils";

type ButtonVariant = "primary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer",
        "transition-all duration-200 ease-out",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-50",
        "rounded-full",

        // Sizes
        size === "sm" && "h-9 px-4 text-button-sm",
        size === "md" && "h-11 px-5 text-button-md",
        size === "lg" && "h-12 px-6 text-button-lg",

        // Variants
        variant === "primary" &&
          "bg-primary text-primary-foreground shadow-(--shadow-glow-sm) hover:bg-primary-hover active:bg-primary-active",

        variant === "outline" &&
          "border border-primary text-primary bg-transparent hover:bg-primary/10 active:bg-primary/20",

        variant === "ghost" &&
          "bg-transparent text-foreground hover:bg-muted active:bg-muted/70",

        className
      )}
      {...props}
    >
      {leftIcon && <span className="flex items-center">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="flex items-center">{rightIcon}</span>}
    </button>
  );
}