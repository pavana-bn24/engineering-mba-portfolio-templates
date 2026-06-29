import { type ElementType, type ReactNode } from "react";
import { cn } from "../../utils";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

interface HeadingProps {
  as?: HeadingLevel;
  children: ReactNode;
  className?: string;
  gradient?: boolean;
}

const tagMap: Record<HeadingLevel, ElementType> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
};

const sizeMap: Record<HeadingLevel, string> = {
  1: "text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15]",
  2: "text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight leading-[1.2]",
  3: "text-xl md:text-2xl font-medium tracking-tight leading-[1.25]",
  4: "text-lg md:text-xl font-medium tracking-tight leading-[1.3]",
  5: "text-base md:text-lg font-medium tracking-normal leading-[1.35]",
  6: "text-sm font-medium tracking-normal leading-[1.4]",
};

export function Heading({ as = 2, children, className, gradient }: HeadingProps) {
  const Tag = tagMap[as];

  return (
    <Tag
      className={cn(
        sizeMap[as],
        gradient && "text-gradient",
        className
      )}
    >
      {children}
    </Tag>
  );
}
