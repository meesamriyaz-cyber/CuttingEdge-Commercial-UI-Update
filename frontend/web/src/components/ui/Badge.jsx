export function Badge({
  children,
  variant = "primary",
  size = "md",
  className = "",
}) {
  const variants = {
    primary:
      "border border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-200",
    secondary:
      "border border-slate-300/70 bg-slate-100/90 text-slate-700 dark:border-white/10 dark:bg-[#081521] dark:text-slate-300",
    success:
      "border border-emerald-300/70 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:text-emerald-200",
    danger:
      "border border-red-300/70 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-950/35 dark:text-red-200",
    warning:
      "border border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-200",
    info:
      "border border-[#145b7d]/25 bg-[#f4f6f8] text-[#145b7d] dark:border-amber-400/30 dark:bg-[#12273a]/70 dark:text-amber-300",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1 font-semibold rounded-md
        ${variants[variant] || variants.secondary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
    >
      {children}
    </span>
  );
}
