import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function RoleGate({
  allow = [],
  children,
  showFallback = false,
  fallback = null,
}) {
  const { user } = useAuthStore();

  if (!user) return null;

  if (!allow.includes(user.clientType)) {
    if (!showFallback) return fallback;

    const isPrivate = user.clientType === "PRIVATE";
    const accountLabel = isPrivate ? "private customer" : "government client";

    return (
      <div className="min-h-[60vh] bg-page px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-[0_18px_50px_-28px_rgba(12,29,44,0.14)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
          <p className="tabular-nums-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400">
            Account Area
          </p>
          <h1 className="font-display mt-3 text-2xl font-bold text-slate-950 dark:text-white">
            This page is not available for your account
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            You are signed in as a {accountLabel}. Use the workspace built for your account type to continue.
          </p>
          <Link
            to="/"
            className="btn-spatial-primary mt-6 inline-flex px-6 py-2.5 text-sm"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
