import { type ElementType, type ReactNode } from "react";
import { cn } from "../../utils";

type TextVariant = "lead" | "body" | "small" | "caption" | "overline" | "mono";

interface TextProps {
  variant?: TextVariant;
  as?: ElementType;
  children: ReactNode;
  className?: string;
  muted?: boolean;
}

const variantMap: Record<TextVariant, string> = {
  lead: "text-lg md:text-xl leading-[1.7]",
  body: "text-base leading-[1.75]",
  small: "text-sm leading-[1.65]",
  caption: "text-xs leading-[1.5]",
  overline: "text-xs uppercase tracking-widest font-medium",
  mono: "text-sm font-mono leading-relaxed",
};

export function Text({
  variant = "body",
  as: Tag = "p",
  children,
  className,
  muted,
}: TextProps) {
  return (
    <Tag
      className={cn(
        variantMap[variant],
        muted && "text-muted",
        className
      )}
    >
      {children}
    </Tag>
  );
}
