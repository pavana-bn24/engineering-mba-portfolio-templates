import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "../../utils";

type GridCols = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 12;

interface GridProps extends HTMLAttributes<HTMLDivElement> {
  cols?: GridCols;
  gap?: "sm" | "md" | "lg" | "xl";
  tabletCols?: GridCols;
  mobileCols?: GridCols;
}

const gapStyles = {
  sm: "gap-3",
  md: "gap-6",
  lg: "gap-8",
  xl: "gap-10",
};

const mobileColMap: Record<GridCols, string> = {
  1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3",
  4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6",
  8: "grid-cols-8", 12: "grid-cols-12",
};

const tabletColMap: Record<GridCols, string> = {
  1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3",
  4: "md:grid-cols-4", 5: "md:grid-cols-5", 6: "md:grid-cols-6",
  8: "md:grid-cols-8", 12: "md:grid-cols-12",
};

const desktopColMap: Record<GridCols, string> = {
  1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3",
  4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6",
  8: "lg:grid-cols-8", 12: "lg:grid-cols-12",
};

const Grid = forwardRef<HTMLDivElement, GridProps>(
  (
    {
      cols = 3,
      gap = "md",
      tabletCols,
      mobileCols,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "grid",
          mobileColMap[mobileCols || 1],
          tabletColMap[tabletCols || Math.min(cols, 2) as GridCols],
          desktopColMap[cols],
          gapStyles[gap],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Grid.displayName = "Grid";
export { Grid };
export type { GridProps };
