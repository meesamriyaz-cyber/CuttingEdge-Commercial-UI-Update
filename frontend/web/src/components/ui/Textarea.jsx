import { forwardRef } from "react";

export const Textarea = forwardRef(
  (
    { label, error, helperText, className = "", containerClassName = "", rows = 4, ...props },
    ref
  ) => {
    return (
      <div className={`space-y-1.5 ${containerClassName}`}>
        {label && (
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          rows={rows}
          className={`
            spatial-input resize-vertical
            ${error ? "!border-red-500 focus:!shadow-[0_0_0_3px_rgba(239,68,68,0.2)]" : ""}
            ${className}
          `}
          {...props}
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        {helperText && !error && (
          <p className="text-sm text-slate-500 dark:text-slate-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
