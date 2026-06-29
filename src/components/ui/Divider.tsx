import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "../../utils";

interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "line" | "dot" | "gradient";
  size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: "w-10",
  md: "w-14",
  lg: "w-20",
};

const Divider = forwardRef<HTMLDivElement, DividerProps>(
  ({ variant = "line", size = "md", className, ...props }, ref) => {
    if (variant === "gradient") {
      return (
        <div
          ref={ref}
          className={cn(
            "h-px bg-gradient-to-r from-primary/40 to-transparent",
            sizeStyles[size],
            className
          )}
          {...props}
        />
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          variant === "dot" ? "h-1.5 w-1.5 rounded-full bg-primary/30" : "h-px bg-primary/30",
          variant === "dot" ? "" : sizeStyles[size],
          className
        )}
        {...props}
      />
    );
  }
);

Divider.displayName = "Divider";
export { Divider };
export type { DividerProps };
