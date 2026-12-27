import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { LogOut, RefreshCw } from "lucide-react";
import {
  resendGovtVerificationCodeApi,
  verifyGovtCodeApi,
} from "../../api/auth";
import HeroLeftContent from "../../components/HeroLeftContent";
import { Button, Input } from "../../components/ui";
import { useAuthStore } from "../../store/authStore";

export default function PostLoginVerification() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUser, logout } = useAuthStore();

  const deliveryState = location.state?.emailDelivery;
  const officialEmail = user?.officialEmail || user?.email || "";

  const [code, setCode] = useState("");
  const [error, setError] = useState(
    deliveryState?.sent === false
      ? "We could not send a fresh code automatically. Please use Resend code below."
      : "",
  );
  const [success, setSuccess] = useState(
    deliveryState?.sent
      ? `A fresh verification code was sent to ${officialEmail}.`
      : "",
  );
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const data = await verifyGovtCodeApi({ code });
      updateUser(data.user);
      setSuccess("Account verified. Opening your dashboard...");
      setTimeout(() => navigate("/", { replace: true }), 500);
    } catch (err) {
      setError(err.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setSuccess("");
    setResendLoading(true);
    try {
      const data = await resendGovtVerificationCodeApi();
      if (data.user) updateUser(data.user);
      setSuccess(data.message || `Verification code sent to ${officialEmail}.`);
    } catch (err) {
      setError(err.message || "Could not resend verification code");
    } finally {
      setResendLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center px-5 py-10 sm:px-8">
      <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-2xl bg-white p-2.5 shadow-[0_16px_60px_-24px_rgba(11,25,38,0.18)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10 sm:p-3">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="hidden lg:block">
            <HeroLeftContent
              eyebrow="Government Verification"
              heading="Confirm the official email for this account."
              description="Verification keeps procurement enquiries, quotations, and department communication tied to the right official contact."
            />
          </div>

          <Motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12"
          >
            <div className="mb-7">
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                Verification Code
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Enter verification code
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Use the 6-digit code sent to your official email. You can request a fresh code anytime.
              </p>
            </div>

            <AnimatePresence>
              {error && (
                <Motion.div
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {error}
                </Motion.div>
              )}
              {success && (
                <Motion.div
                  className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {success}
                </Motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Official email"
                type="email"
                value={officialEmail}
                readOnly
                className="cursor-not-allowed opacity-75"
              />
              <Input
                label="Verification code"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                required
                placeholder="Enter 6-digit code"
              />

              <Button
                type="submit"
                disabled={loading || code.length !== 6}
                isLoading={loading}
                size="lg"
                className="w-full"
              >
                Complete Verification
              </Button>
            </form>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                variant="secondary"
                onClick={handleResend}
                disabled={resendLoading}
                isLoading={resendLoading}
                className="w-full"
              >
                {!resendLoading && <RefreshCw size={15} />}
                Resend Code
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                className="w-full"
              >
                <LogOut size={15} />
                Sign Out
              </Button>
            </div>
          </Motion.div>
        </div>
      </div>
    </div>
  );
}
