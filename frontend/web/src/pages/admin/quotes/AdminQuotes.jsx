import { useEffect, useState } from "react";
import { fetchAdminQuotes } from "../../../api/adminQuotes";
import { ChevronRight } from "lucide-react";
import { Button } from "../../../components/ui";

function getQuoteStatusClass(status) {
  switch (status) {
    case "ACCEPTED":
    case "APPROVED":
      return "border-emerald-300/70 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:text-emerald-300";
    case "REJECTED":
    case "EXPIRED":
      return "border-red-300/70 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-950/35 dark:text-red-300";
    case "SENT":
      return "border-[#145b7d]/25 bg-[#f4f6f8] text-[#145b7d] dark:border-amber-400/30 dark:bg-[#12273a]/75 dark:text-amber-300";
    default:
      return "border-slate-300/70 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-[#12273a] dark:text-slate-300";
  }
}

export default function AdminQuotes() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await fetchAdminQuotes();
    setQuotes(Array.isArray(data) ? data : data.quotes || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const quoteRows = quotes.map((quote) => ({
    id: quote._id,
    number: quote.quoteNumber || quote._id.slice(-6).toUpperCase(),
    department:
      quote.enquiry?.user?.organizationName || quote.user?.name || "—",
    amount: quote.price,
    status: quote.status,
  }));

  return (
    <div className="space-y-6 py-2">
      <div>
        <span className="signal-chip">Quotations</span>
        <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          Government Quotes
        </h2>
        <p className="mt-1 text-sm tabular-nums text-slate-600 dark:text-slate-400">
          {quoteRows.length} total quote{quoteRows.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="spatial-glass hidden overflow-hidden rounded-xl md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-slate-900/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-[#081521] dark:text-slate-400">
              <tr>
                <th className="p-4 text-left">Quote #</th>
                <th className="p-4 text-left">Department</th>
                <th className="p-4 text-left">Amount</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
              {loading && (
                <tr>
                  <td
                    className="p-8 text-center text-slate-600 dark:text-slate-400"
                    colSpan={5}
                  >
                    Loading quotes...
                  </td>
                </tr>
              )}

              {!loading && quoteRows.length === 0 && (
                <tr>
                  <td
                    className="p-8 text-center text-slate-500 dark:text-slate-400"
                    colSpan={5}
                  >
                    No quotes found
                  </td>
                </tr>
              )}

              {quoteRows.map((quote) => (
                <tr
                  key={quote.id}
                  className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                >
                  <td className="p-4 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    #{quote.number}
                  </td>
                  <td className="p-4 font-medium text-slate-900 dark:text-slate-100">
                    {quote.department}
                  </td>
                  <td className="p-4 font-semibold tabular-nums text-slate-900 dark:text-white">
                    ₹{Number(quote.amount || 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold ${getQuoteStatusClass(
                        quote.status,
                      )}`}
                    >
                      {quote.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      size="sm"
                      to={`/admin/quotes/${quote.id}`}
                      className="min-h-8 px-3 py-1.5 text-xs"
                    >
                      View
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-3 md:hidden">
        {loading && (
          <div className="spatial-glass rounded-xl p-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Loading quotes...
          </div>
        )}

        {!loading && quoteRows.length === 0 && (
          <div className="spatial-glass rounded-xl p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No quotes found
          </div>
        )}

        {quoteRows.map((quote) => (
          <div key={quote.id} className="spatial-glass rounded-xl p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Quote #{quote.number}
                </p>
                <h3 className="mt-1 break-words font-semibold text-slate-900 dark:text-white">
                  {quote.department}
                </h3>
                <p className="mt-1 text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                  ₹{Number(quote.amount || 0).toLocaleString("en-IN")}
                </p>
              </div>
              <span
                className={`w-fit rounded-md border px-2.5 py-1 text-xs font-semibold ${getQuoteStatusClass(
                  quote.status,
                )}`}
              >
                {quote.status}
              </span>
            </div>
            <Button
              size="sm"
              to={`/admin/quotes/${quote.id}`}
              className="mt-4 w-full"
            >
              View Quote
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
