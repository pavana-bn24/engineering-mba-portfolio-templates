import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "../../utils";
import { fadeInUp } from "../../animations";
import { useScrollReveal } from "../../hooks";
import { Divider } from "./Divider";
import { Heading } from "./Heading";
import { Text } from "./Text";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  badge?: string;
  titleAs?: 1 | 2 | 3;
  className?: string;
  action?: ReactNode;
}

export function SectionTitle({
  title,
  subtitle,
  align = "left",
  badge,
  titleAs = 2,
  className,
  action,
}: SectionTitleProps) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <motion.div
      ref={ref}
      variants={fadeInUp}
      initial="hidden"
      animate={isVisible ? "visible" : "hidden"}
      className={cn(
        "flex flex-col gap-4 mb-12 md:mb-16",
        align === "center" && "items-center text-center",
        className
      )}
    >
      {badge && (
        <span className="inline-flex items-center px-3 py-1 text-[10px] font-semibold rounded-full bg-primary/[0.06] text-primary border border-border-primary w-fit uppercase tracking-widest">
          {badge}
        </span>
      )}
      <Divider size="sm" />
      <div className={cn("flex", align === "center" ? "flex-col items-center" : "items-end justify-between w-full")}>
        <div>
          <Heading as={titleAs} className="mb-2">{title}</Heading>
        </div>
        {action && <div className="flex-shrink-0 hidden md:block">{action}</div>}
      </div>
      {subtitle && (
        <Text variant="lead" muted className="max-w-2xl">
          {subtitle}
        </Text>
      )}
    </motion.div>
  );
}
