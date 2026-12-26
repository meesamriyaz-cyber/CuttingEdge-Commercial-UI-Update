import { useState } from "react";
import { motion as Motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, ArrowRight } from "lucide-react";
import { requestPasswordReset } from "../../api/passwordReset";
import { Button, Input } from "../../components/ui";
import toast from "react-hot-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
      toast.success("Password reset link sent to your email");
    } catch (err) {
      toast.error(err.message || "Failed to send reset link");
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
        <div className="mb-7 text-center">
          <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
            Password Reset
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Forgot your password?
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enter your email and we will send you a reset link.
          </p>
        </div>

        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
              <Mail size={22} />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              If an account exists with that email, you will receive a password reset link shortly.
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
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Button type="submit" disabled={loading} isLoading={loading} size="lg" className="w-full">
              Send Reset Link
              {!loading && <ArrowRight size={16} />}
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
        )}
      </Motion.div>
    </div>
  );
}
