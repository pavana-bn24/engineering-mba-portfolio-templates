import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "../../utils";

type BadgeVariant = "primary" | "secondary" | "ghost" | "success" | "warning" | "error" | "info";
type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  primary: "bg-primary/[0.08] text-primary border border-border-primary font-medium",
  secondary: "bg-white/[0.04] text-muted border border-border",
  ghost: "bg-transparent text-muted border border-transparent",
  success: "bg-success/[0.08] text-success border border-success/20",
  warning: "bg-warning/[0.08] text-warning border border-warning/20",
  error: "bg-error/[0.08] text-error border border-error/20",
  info: "bg-info/[0.08] text-info border border-info/20",
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "px-2.5 py-0.5 text-[10px] gap-1",
  md: "px-3 py-1 text-xs gap-1.5",
  lg: "px-4 py-1.5 text-sm gap-1.5",
};

const dotColorMap: Record<BadgeVariant, string> = {
  primary: "bg-primary",
  secondary: "bg-muted",
  ghost: "bg-muted",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "primary", size = "sm", dot, className, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full whitespace-nowrap",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span className={cn("w-1.5 h-1.5 rounded-full", dotColorMap[variant])} />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";
export { Badge };
export type { BadgeProps };
