import { forwardRef } from "react";

export const Card = forwardRef(
  ({ className = "", children, hover = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`
          bg-white dark:bg-[#0c1d2c]
          ring-1 ring-slate-900/8 dark:ring-white/10
          rounded-2xl
          shadow-[0_2px_12px_-4px_rgba(11,25,38,0.08)]
          dark:shadow-[0_18px_48px_-28px_rgba(2,6,23,0.75)]
          transition-all duration-200
          ${hover ? "hover:-translate-y-0.5 hover:shadow-xl hover:ring-slate-900/15 dark:hover:ring-amber-400/35" : ""}
          ${className}
        `}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

export const CardHeader = forwardRef(
  ({ className = "", children, ...props }, ref) => (
    <div ref={ref} className={`p-6 pb-0 ${className}`} {...props}>
      {children}
    </div>
  )
);
CardHeader.displayName = "CardHeader";

export const CardBody = forwardRef(
  ({ className = "", children, ...props }, ref) => (
    <div ref={ref} className={`p-6 ${className}`} {...props}>
      {children}
    </div>
  )
);
CardBody.displayName = "CardBody";

export const CardFooter = forwardRef(
  ({ className = "", children, ...props }, ref) => (
    <div ref={ref} className={`p-6 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
);
CardFooter.displayName = "CardFooter";
