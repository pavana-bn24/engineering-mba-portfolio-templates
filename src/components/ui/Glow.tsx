import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "../../utils";

interface GlowProps extends HTMLAttributes<HTMLDivElement> {
  color?: "primary" | "white";
  size?: "sm" | "md" | "lg";
  blur?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
}

const colorStyles = {
  primary: "bg-primary/[0.08]",
  white: "bg-white/[0.02]",
};

const sizeStyles = {
  sm: "w-48 h-48",
  md: "w-80 h-80",
  lg: "w-[30rem] h-[30rem]",
};

const blurStyles = {
  sm: "blur-[60px]",
  md: "blur-[100px]",
  lg: "blur-[120px]",
  xl: "blur-[160px]",
  "2xl": "blur-[200px]",
  "3xl": "blur-[250px]",
};

const Glow = forwardRef<HTMLDivElement, GlowProps>(
  ({ color = "primary", size = "md", blur = "lg", className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "absolute rounded-full pointer-events-none -z-10",
          colorStyles[color],
          sizeStyles[size],
          blurStyles[blur],
          className
        )}
        {...props}
      />
    );
  }
);

Glow.displayName = "Glow";
export { Glow };
export type { GlowProps };
