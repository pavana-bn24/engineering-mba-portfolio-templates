import { type ButtonHTMLAttributes, forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "../../utils";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger" | "success";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  iconOnly?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active shadow-md",
  secondary:
    "bg-white/[0.03] text-on-surface hover:bg-white/[0.06] active:bg-white/[0.1] border border-border",
  ghost:
    "text-muted hover:text-on-surface hover:bg-white/[0.03] active:bg-white/[0.06]",
  outline:
    "border border-border-primary text-primary hover:bg-primary/[0.06] active:bg-primary/[0.1]",
  danger:
    "bg-error/8 text-error border border-error/25 hover:bg-error/15 active:bg-error/25",
  success:
    "bg-success/8 text-success border border-success/25 hover:bg-success/15 active:bg-success/25",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-1.5 text-xs gap-1.5",
  md: "px-6 py-2 text-sm gap-2",
  lg: "px-8 py-2.5 text-sm gap-2.5",
};

const iconOnlySizes: Record<ButtonSize, string> = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-12 h-12",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      icon,
      iconPosition = "left",
      iconOnly,
      loading,
      fullWidth,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const buttonAriaLabel = loading && iconOnly && !props["aria-label"]
      ? "Loading"
      : undefined;

    return (
      <motion.button
        ref={ref}
        whileHover={isDisabled ? undefined : { scale: 1.02 }}
        whileTap={isDisabled ? undefined : { scale: 0.98 }}
        transition={{ type: "spring", stiffness: 500, damping: 30, mass: 0.5 }}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer rounded-full",
          "focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
          variantStyles[variant],
          iconOnly ? iconOnlySizes[size] : sizeStyles[size],
          fullWidth && "w-full",
          isDisabled && "opacity-disabled cursor-not-allowed pointer-events-none",
          className
        )}
        disabled={isDisabled}
        aria-label={buttonAriaLabel}
        {...(props as any)}
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden={iconOnly} />
        ) : icon && iconPosition === "left" ? (
          icon
        ) : null}
        {!iconOnly && children}
        {!loading && icon && iconPosition === "right" && !iconOnly && icon}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export { Button };
export type { ButtonProps };
