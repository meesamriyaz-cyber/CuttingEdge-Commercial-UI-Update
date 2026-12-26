import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import RoleGate from "../../components/RoleGate";
import { Button } from "../../components/ui";

export default function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.orderId;
  const paymentMethod = location.state?.paymentMethod;
  const paymentId = location.state?.paymentId;

  useEffect(() => {
    if (!orderId) {
      navigate("/orders");
    }
  }, [orderId, navigate]);

  return (
    <RoleGate allow={["PRIVATE"]} showFallback>
      <div className="min-h-screen bg-page px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_-34px_rgba(12,29,44,0.2)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
          <div className="relative bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] px-8 py-12 text-center text-white">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/30">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="font-mono text-xs text-emerald-300">Order confirmed</p>
            <h1 className="font-display mt-2 text-3xl font-semibold text-white">
              Order placed successfully
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Thank you for ordering with Cutting Edge Enterprises. Your order is now being processed.
            </p>
            <div className="khatamband-divider absolute inset-x-0 bottom-0 opacity-85" />
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="divide-y divide-slate-900/10 rounded-2xl bg-[#f4f6f8] px-5 py-1 dark:divide-white/10 dark:bg-[#081521]">
              <Row label="Order ID" value={orderId} mono />
              <Row label="Order date" value={new Date().toLocaleDateString("en-IN")} mono />
              <Row
                label="Payment method"
                value={paymentMethod === "online" ? "Online Payment" : "Cash on Delivery"}
              />
              {paymentId && <Row label="Payment ID" value={paymentId} mono />}
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                What happens next
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li>Order confirmation has been recorded against your account.</li>
                <li>Track delivery progress and invoices in the My Orders section.</li>
                <li>Reach out to our Srinagar desk for delivery or billing support.</li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button onClick={() => navigate("/orders")} className="flex-1" size="lg">
                View My Orders
              </Button>
              <Button variant="secondary" onClick={() => navigate("/")} className="flex-1" size="lg">
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    </RoleGate>
  );
}

function Row({ label, value, mono = false }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span
        className={`text-sm font-semibold text-slate-950 dark:text-white ${
          mono ? "tabular-nums-mono" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}
