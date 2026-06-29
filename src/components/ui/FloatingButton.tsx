import { type ButtonHTMLAttributes, forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "../../utils";

interface FloatingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  position?: "top-right" | "bottom-right" | "bottom-left";
  label?: string;
}

const positionStyles = {
  "top-right": "top-6 right-6",
  "bottom-right": "bottom-6 right-6",
  "bottom-left": "bottom-6 left-6",
};

const FloatingButton = forwardRef<HTMLButtonElement, FloatingButtonProps>(
  ({ icon, position = "bottom-right", label, className, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={cn(
          "fixed z-50 flex items-center justify-center w-12 h-12 rounded-full",
          "bg-primary text-on-primary shadow-lg shadow-glow",
          "hover:shadow-xl hover:shadow-glow",
          "transition-shadow duration-300",
          positionStyles[position],
          className
        )}
        title={label}
        {...(props as any)}
      >
        {icon}
      </motion.button>
    );
  }
);

FloatingButton.displayName = "FloatingButton";
export { FloatingButton };
export type { FloatingButtonProps };
