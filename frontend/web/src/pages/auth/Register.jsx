import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { ArrowRight, UserRound, Building2 } from "lucide-react";
import { registerApi } from "../../api/auth";
import HeroLeftContent from "../../components/HeroLeftContent";
import { Button, Input } from "../../components/ui";

const ACCOUNT_TYPES = [
  {
    id: "PRIVATE",
    title: "Private customer",
    description: "Direct cart, checkout, and GST orders.",
    icon: UserRound,
  },
  {
    id: "PUBLIC",
    title: "Government / GeM",
    description: "Enquiries, quotes, and institutional workflow.",
    icon: Building2,
  },
];

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clientType, setClientType] = useState("PRIVATE");
  const [orgName, setOrgName] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = { name, email, password, clientType };
      if (clientType === "PUBLIC") {
        payload.departmentName = orgName;
        payload.officialEmail = officialEmail;
      }

      const data = await registerApi(payload);
      const emailNeedsResend =
        clientType === "PUBLIC" && data.emailDelivery?.sent === false;

      setSuccess(
        emailNeedsResend
          ? "Account created, but the verification email could not be delivered. Sign in and use Resend code on the verification screen."
          : "Account created successfully. Redirecting to sign in...",
      );
      setTimeout(() => navigate("/login"), emailNeedsResend ? 3200 : 1800);
    } catch (err) {
      const deliveryError = err.payload?.emailDelivery?.error;
      setError(
        deliveryError
          ? `${err.message} Reason: ${deliveryError}`
          : err.message || "Registration failed",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center px-5 py-10 sm:px-8">
      <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-2xl bg-white p-2.5 shadow-[0_16px_60px_-24px_rgba(11,25,38,0.18)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10 sm:p-3">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="hidden lg:block">
            <HeroLeftContent
              eyebrow="Account Setup"
              heading="Built for private teams and public departments."
              description="Choose your workflow once during registration to unlock direct ordering or verified GeM quotation channels."
            />
          </div>

          <Motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-10"
          >
            <div className="mb-7">
              <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                Account Setup
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Create your account
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Select your customer type and get started in minutes.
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
              <div className="grid gap-3 sm:grid-cols-2">
                {ACCOUNT_TYPES.map((type) => {
                  const Icon = type.icon;
                  const active = clientType === type.id;

                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setClientType(type.id)}
                      className={`rounded-2xl p-4 text-left transition-all ${
                        active
                          ? "bg-slate-950 text-white ring-1 ring-slate-950 dark:bg-amber-500 dark:text-slate-950 dark:ring-amber-400"
                          : "bg-slate-100/80 text-slate-900 ring-1 ring-slate-900/10 hover:bg-slate-100 dark:bg-[#081521] dark:text-white dark:ring-white/10 dark:hover:bg-white/[0.08]"
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${active ? "text-amber-400 dark:text-slate-950" : "text-amber-700 dark:text-amber-400"}`} />
                      <h2 className="font-display mt-3 text-sm font-semibold">
                        {type.title}
                      </h2>
                      <p className={`mt-1 text-xs leading-relaxed ${active ? "text-slate-300 dark:text-slate-900" : "text-slate-500 dark:text-slate-400"}`}>
                        {type.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Input
                label="Password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {clientType === "PUBLIC" && (
                <div className="space-y-4 rounded-2xl bg-slate-100/70 p-4 dark:bg-[#081521]">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                      Procurement contact details
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Used for official department verification and quotation handling.
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Department / organization"
                      placeholder="Department / Organization"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      required
                    />
                    <Input
                      label="Official email"
                      type="email"
                      placeholder="name@department.gov.in"
                      value={officialEmail}
                      onChange={(e) => setOfficialEmail(e.target.value)}
                      helperText="Department-issued government email only."
                      required
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                isLoading={loading}
                size="lg"
                className="w-full"
              >
                Create Account
                {!loading && <ArrowRight size={16} />}
              </Button>
            </form>

            <div className="mt-7 border-t border-slate-900/10 pt-5 text-center text-sm text-slate-600 dark:border-white/10 dark:text-slate-400">
              Already registered?{" "}
              <Link
                to="/login"
                className="font-semibold text-amber-700 transition-colors hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
              >
                Sign in
              </Link>
            </div>
          </Motion.div>
        </div>
      </div>
    </div>
  );
}
