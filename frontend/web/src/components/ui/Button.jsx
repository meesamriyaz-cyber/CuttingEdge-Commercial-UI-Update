import { forwardRef } from "react";
import { useNavigate } from "react-router-dom";

const variants = {
  primary:
    "bg-slate-950 text-white hover:bg-[#145b7d] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 shadow-sm hover:-translate-y-0.5",
  secondary:
    "bg-white text-slate-900 border border-slate-900/12 hover:border-slate-900/35 dark:bg-[#0c1d2c] dark:text-slate-100 dark:border-white/15 dark:hover:border-amber-400/50 hover:-translate-y-0.5",
  ghost:
    "hover:bg-slate-900/5 dark:hover:bg-white/8 text-slate-700 dark:text-slate-200",
  danger:
    "bg-[#9f2b2b] hover:bg-[#872323] text-white shadow-sm",
  link:
    "text-[#145b7d] dark:text-amber-400 hover:text-[#c2640c] dark:hover:text-amber-300 underline-offset-4 hover:underline",
};

const sizes = {
  sm: "min-h-9 px-4 py-1.5 text-sm",
  md: "min-h-10 px-5 py-2 text-sm",
  lg: "min-h-12 px-7 py-3 text-sm sm:text-base",
};

export const Button = forwardRef(
  (
    {
      variant = "primary",
      size = "md",
      className = "",
      children,
      disabled = false,
      isLoading = false,
      to,
      onClick,
      ...props
    },
    ref
  ) => {
    const navigate = useNavigate();

    const handleClick = (e) => {
      if (onClick) onClick(e);
      if (to && !disabled && !isLoading) navigate(to);
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        onClick={handleClick}
        className={`
          inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0
          font-semibold rounded-full
          transition-all duration-200
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
          disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0
          active:translate-y-0
          ${variants[variant]}
          ${sizes[size]}
          ${className}
        `}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-1.5 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
