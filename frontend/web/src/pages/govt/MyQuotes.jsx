import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import RoleGate from "../../components/RoleGate";
import { API_URL } from "../../api/client";
import { Button } from "../../components/ui";
import PageHeader from "../../components/PageHeader";
import stageNetworkingImg from "../../assets/images/editorial/stage_networking.jpg";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function MyQuotes() {
  const { accessToken } = useAuthStore();

  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadQuotes() {
    try {
      const res = await fetch(`${API_URL}/govt/quotes/my`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to load quotes");

      setQuotes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuotes();
  }, []);

  if (loading) {
    return (
      <RoleGate allow={["PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-[1440px] space-y-5">
            <div className="shimmer-skeleton h-48 rounded-2xl" />
            <div className="shimmer-skeleton h-40 rounded-2xl" />
          </div>
        </div>
      </RoleGate>
    );
  }

  if (error) {
    return (
      <RoleGate allow={["PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
            <p className="text-sm font-medium text-red-600 dark:text-red-300">{error}</p>
          </div>
        </div>
      </RoleGate>
    );
  }

  return (
    <RoleGate allow={["PUBLIC"]} showFallback>
      <div className="min-h-screen bg-page pb-20">
        <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
          <PageHeader
            variant="compact"
            eyebrow="Procurement workspace"
            title="My quotes"
            description="Review active quotations, validity windows, and official GST commercial proposals."
            image={stageNetworkingImg}
            rightSlot={
              <div className="rounded-2xl bg-white/[0.08] px-6 py-4 backdrop-blur ring-1 ring-white/15">
                <p className="font-mono text-xs text-slate-300">Total quotes</p>
                <p className="font-display tabular-nums-mono mt-1 text-3xl font-semibold text-white">
                  {quotes.length}
                </p>
              </div>
            }
          />

          {quotes.length === 0 ? (
            <div className="rounded-2xl bg-white p-14 text-center shadow-[0_18px_50px_-30px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                No quotes issued yet
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Quotes will appear here after your enquiries are reviewed by our team.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {quotes.map((quote) => {
                const isExpired = new Date(quote.validityDate) < new Date();
                const hasEnquiry = quote.enquiry && quote.enquiry._id;
                const statusText = isExpired ? "Expired" : quote.status;
                const statusColor = isExpired
                  ? "text-red-600 dark:text-red-400"
                  : quote.status === "SENT"
                    ? "text-amber-700 dark:text-amber-300"
                    : quote.status === "ACCEPTED"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400";

                return (
                  <div
                    key={quote._id}
                    className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_12px_36px_-24px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 transition hover:shadow-[0_18px_46px_-24px_rgba(12,29,44,0.18)] dark:bg-[#0c1d2c] dark:ring-white/10"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                          {quote.enquiry?.product?.name || "Service / Product"}
                        </h3>
                        {quote.enquiry?.product?.sku && (
                          <p className="tabular-nums-mono mt-1 text-xs text-slate-400">
                            SKU {quote.enquiry.product.sku}
                          </p>
                        )}
                      </div>

                      <span className={`font-mono shrink-0 text-xs font-medium ${statusColor}`}>
                        {statusText}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-900/10 pt-5 dark:border-white/10">
                      <div>
                        <p className="font-mono text-xs text-slate-400">Amount</p>
                        <p className="font-display tabular-nums-mono mt-1 text-xl font-semibold text-slate-950 dark:text-white">
                          {currencyFormatter.format(quote.price || 0)}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-xs text-slate-400">Valid until</p>
                        <p
                          className={`tabular-nums-mono mt-1.5 text-xs font-semibold ${
                            isExpired ? "text-red-600 dark:text-red-400" : "text-slate-950 dark:text-white"
                          }`}
                        >
                          {new Date(quote.validityDate).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-xs text-slate-400">Issued</p>
                        <p className="tabular-nums-mono mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                          {new Date(quote.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto pt-6">
                      {hasEnquiry ? (
                        <Button to={`/quotes/enquiry/${quote.enquiry._id}`}>
                          View Quote Details
                        </Button>
                      ) : (
                        <Button variant="secondary" disabled>
                          Enquiry Data Unavailable
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </RoleGate>
  );
}
