import { type HTMLAttributes, forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "../../utils";

type CardVariant = "default" | "surface" | "outlined" | "elevated";
type CardPadding = "none" | "sm" | "md" | "lg";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  hover?: boolean;
  glow?: boolean;
  imageSrc?: string;
  imageAlt?: string;
}

const variantStyles: Record<CardVariant, string> = {
  default: "bg-white/[0.015] border border-border",
  surface: "bg-surface border border-border",
  outlined: "bg-transparent border border-border",
  elevated: "bg-surface-elevated border border-border shadow-lg",
};

const paddingStyles: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-10",
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = "default",
      padding = "md",
      hover = true,
      glow,
      imageSrc,
      imageAlt = "",
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <motion.div
        ref={ref}
        whileHover={
          hover
            ? { y: -3, transition: { type: "spring", stiffness: 300, damping: 25 } }
            : undefined
        }
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className={cn(
          "rounded-xl transition-[border-color,box-shadow] duration-500 overflow-hidden",
          variantStyles[variant],
          hover && "hover:border-border-hover hover:shadow-lg",
          glow && "shadow-glow",
          className
        )}
        {...(props as any)}
      >
        {imageSrc && (
          <div className="aspect-video overflow-hidden">
            <img
              src={imageSrc}
              alt={imageAlt}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <div className={paddingStyles[padding]}>{children}</div>
      </motion.div>
    );
  }
);

Card.displayName = "Card";
export { Card };
export type { CardProps };
