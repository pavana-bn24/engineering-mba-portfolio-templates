import { type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from "react";
import { cn } from "../../utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  multiline?: false;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  multiline: true;
}

type CombinedProps = InputProps | TextareaProps;

const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement, CombinedProps>(
  ({ label, error, hint, icon, multiline, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    const baseStyles = cn(
      "w-full bg-white/[0.04] border border-border rounded-xl px-4 py-2.5",
      "text-on-surface placeholder:text-muted/50",
      "focus:outline-none focus:border-border-primary focus:ring-1 focus:ring-primary/[0.15]",
      "transition-all duration-300",
      "disabled:opacity-disabled disabled:cursor-not-allowed",
      icon ? "pl-10" : "",
      error && "border-error/50 focus:border-error focus:ring-error/20",
      className
    );

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-muted">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              {icon}
            </div>
          )}
          {multiline ? (
            <textarea
              ref={ref as React.Ref<HTMLTextAreaElement>}
              id={inputId}
              className={cn(baseStyles, "resize-y min-h-[100px]")}
              {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              ref={ref as React.Ref<HTMLInputElement>}
              id={inputId}
              className={baseStyles}
              {...(props as InputHTMLAttributes<HTMLInputElement>)}
            />
          )}
        </div>
        {hint && !error && (
          <span className="text-xs text-muted/60">{hint}</span>
        )}
        {error && (
          <span className="text-xs text-error">{error}</span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export { Input };
export type { InputProps, TextareaProps };
