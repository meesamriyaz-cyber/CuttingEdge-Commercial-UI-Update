import { useState, useEffect } from "react";
import { motion as Motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { Lock, ArrowLeft, Check } from "lucide-react";
import { resetPassword } from "../../api/passwordReset";
import { Button, Input } from "../../components/ui";
import toast from "react-hot-toast";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) toast.error("Invalid or missing reset token");
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!token) return toast.error("Invalid reset link");
    if (newPassword.length < 6) return toast.error("Password must be at least 6 characters");
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match");

    setLoading(true);
    try {
      await resetPassword(token, newPassword);
      setSuccess(true);
      toast.success("Password reset successful");
    } catch (err) {
      toast.error(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center px-5 py-12">
      <Motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mx-auto w-full max-w-md rounded-2xl bg-white p-8 shadow-[0_16px_50px_-24px_rgba(11,25,38,0.16)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10"
      >
        {!token ? (
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              Invalid Link
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              The password reset link is invalid or has expired.
            </p>
            <Link
              to="/forgot-password"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400"
            >
              <ArrowLeft size={15} />
              Request a new link
            </Link>
          </div>
        ) : success ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
              <Check size={22} />
            </div>
            <h1 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              Password Reset
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your password has been reset successfully.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400"
            >
              <ArrowLeft size={15} />
              Back to login
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-7 text-center">
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                New Password
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Reset your password
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Enter a new password for your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="New Password"
                type="password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                rightIcon={<Lock className="h-4 w-4" />}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                rightIcon={<Lock className="h-4 w-4" />}
              />

              <Button type="submit" disabled={loading} isLoading={loading} size="lg" className="w-full">
                Reset Password
              </Button>

              <p className="text-center text-sm">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400"
                >
                  <ArrowLeft size={14} />
                  Back to login
                </Link>
              </p>
            </form>
          </>
        )}
      </Motion.div>
    </div>
  );
}
