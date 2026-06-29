import { type ImgHTMLAttributes, forwardRef } from "react";
import { cn } from "../../utils";

type AvatarSize = "sm" | "md" | "lg" | "xl";

interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  size?: AvatarSize;
  fallback?: string;
}

const sizeStyles: Record<AvatarSize, string> = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-14 h-14 text-base",
  xl: "w-20 h-20 text-lg",
};

const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({ size = "md", fallback, className, alt, ...props }, ref) => {
    return (
      <div
        className={cn(
          "relative rounded-full overflow-hidden bg-surface-container border border-border flex-shrink-0",
          sizeStyles[size],
          className
        )}
      >
        {props.src ? (
          <img
            ref={ref}
            className="w-full h-full object-cover"
            alt={alt || "Avatar"}
            {...props}
          />
        ) : fallback ? (
          <div className="w-full h-full flex items-center justify-center font-semibold text-on-surface-variant bg-surface-container">
            {fallback}
          </div>
        ) : null}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";
export { Avatar };
export type { AvatarProps };
