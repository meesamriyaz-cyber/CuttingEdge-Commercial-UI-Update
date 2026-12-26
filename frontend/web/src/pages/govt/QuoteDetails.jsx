import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import RoleGate from "../../components/RoleGate";
import { API_URL } from "../../api/client";
import { ArrowLeft, Printer, Download } from "lucide-react";
import toast from "react-hot-toast";

export default function QuoteDetails() {
  const { id, enquiryId } = useParams();
  const navigate = useNavigate();
  const { accessToken } = useAuthStore();

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  async function loadQuote() {
    try {
      setLoading(true);
      setError("");

      const endpoint = enquiryId
        ? `${API_URL}/govt/quotes/by-enquiry/${enquiryId}`
        : `${API_URL}/govt/quotes/${id}`;

      const res = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Quote not found");

      setQuote(data);
    } catch (err) {
      setError(err.message);
      setQuote(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuote();
  }, [id, enquiryId]);

  async function decide(decision) {
    setActionLoading(true);

    try {
      const decisionEnquiryId = quote?.enquiry?._id || enquiryId;

      const res = await fetch(
        `${API_URL}/govt/quotes/by-enquiry/${decisionEnquiryId}/decision`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ decision }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      toast.success(`Quote ${decision.toLowerCase()} successfully`);
      loadQuote();
    } catch (err) {
      toast.error(err.message || "Could not update quote");
    } finally {
      setActionLoading(false);
    }
  }

  async function downloadPDF() {
    try {
      const res = await fetch(`${API_URL}/govt/quotes/${quote._id}/pdf`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to download PDF");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Quote-${quote._id.slice(-6)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      toast.error(err.message || "Failed to download PDF");
    }
  }

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <RoleGate allow={["PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12">
          <div className="mx-auto max-w-4xl">
            <div className="theme-card rounded-[24px] p-10 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#145b7d] border-t-transparent dark:border-amber-400 dark:border-t-transparent" />
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Loading quote...
              </p>
            </div>
          </div>
        </div>
      </RoleGate>
    );
  }

  if (error)
    return (
      <RoleGate allow={["PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12">
        <div className="theme-card mx-auto max-w-xl rounded-[24px] p-8 text-center">
          <p className="mb-4 text-sm font-medium text-red-600 dark:text-red-300">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="btn-spatial-primary px-4 py-2 text-sm"
          >
            Go Back
          </button>
        </div>
      </div>
      </RoleGate>
    );

  if (!quote) {
    return (
      <RoleGate allow={["PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12">
          <div className="theme-card mx-auto max-w-xl rounded-[24px] p-8 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Quote not available
            </p>
          </div>
        </div>
      </RoleGate>
    );
  }

  const enquiry = quote.enquiry;
  const product = enquiry?.product;
  const isExpired = new Date(quote.validityDate) < new Date();
  const displayStatus = isExpired && quote.status === "SENT" ? "EXPIRED" : quote.status;
  const canDecide = quote.status === "SENT" && !isExpired;

  // Seller information (company details)
  const seller = {
    name: "Cutting Edge Enterprises",
    address: "Srinagar, Jammu & Kashmir",
    gstin: "01ABCDE1234F1Z5",
  };

  // Buyer information (government client)
  const buyer = {
    name: enquiry?.organizationName || enquiry?.name || "Government Client",
    address: enquiry?.address || "Government Office",
  };

  // Calculate pricing details
  const baseAmount = parseFloat(quote.price) || 0;
  const cgst = baseAmount * 0.09;
  const sgst = baseAmount * 0.09;
  const totalTax = cgst + sgst;
  const grandTotal = baseAmount + totalTax;

  const pricing = {
    baseAmount,
    discountAmount: 0,
    taxableAmount: baseAmount,
    cgst,
    sgst,
    totalTax,
    grandTotal,
  };

  return (
    <RoleGate allow={["PUBLIC"]} showFallback>
      <div className="min-h-screen bg-page px-4 py-8 print:bg-white print:px-0 print:py-0">
        {/* Action Buttons - Hidden when printing */}
        <div className="mx-auto mb-6 flex max-w-4xl flex-col gap-3 sm:flex-row print:hidden">
          <button
            onClick={() => navigate(-1)}
            className="btn-spatial-secondary px-4 py-2 text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <button
            onClick={handlePrint}
            className="btn-spatial-primary px-4 py-2 text-sm"
          >
            <Printer className="h-4 w-4" />
            Print Quote
          </button>
          <button
            onClick={downloadPDF}
            className="btn-success gap-2 px-4 py-2 text-sm"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>

        {/* Quote Container */}
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_-34px_rgba(12,29,44,0.2)] ring-1 ring-slate-900/6 print:rounded-none print:border-0 print:bg-white print:shadow-none print:ring-0 dark:bg-[#0c1d2c] dark:ring-white/10">
          {/* Header Section */}
          <div className="relative bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-6 text-white sm:p-8 print:bg-[#0c1d2c]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-xs text-amber-300">
                  Official government quotation
                </p>
                <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-white">
                  Quotation
                </h1>
              </div>
              <div className="text-left sm:text-right">
                <div className="font-display text-2xl font-semibold text-white">{seller.name}</div>
                <div className="mt-1 text-sm text-slate-300">
                  {seller.address}
                </div>
                <div className="tabular-nums-mono text-xs text-amber-300">
                  GSTIN: {seller.gstin}
                </div>
              </div>
            </div>
            <div className="khatamband-divider absolute inset-x-0 bottom-0 opacity-85" />
          </div>

          {/* Quote Details */}
          <div className="border-b border-slate-200 p-4 dark:border-white/10 sm:p-8 print:border-slate-200">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
              {/* Bill To */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 print:text-slate-600">
                  Quotation For
                </h3>
                <div className="panel-muted p-4 print:bg-slate-50">
                  <div className="text-lg font-semibold text-slate-900 dark:text-white print:text-slate-900">
                    {buyer.name}
                  </div>
                  <div className="mt-1 text-slate-600 dark:text-slate-300 print:text-slate-700">{buyer.address}</div>
                </div>
              </div>

              {/* Quote Info */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 print:text-slate-600">
                  Quote Details
                </h3>
                <div className="panel-muted space-y-2 p-4 tabular-nums print:bg-slate-50">
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                    <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Quote Number:</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white print:text-slate-900">
                      {quote._id.slice(-8).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                    <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Quote Date:</span>
                    <span className="font-semibold text-slate-900 dark:text-white print:text-slate-900">
                      {new Date(quote.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                    <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Valid Until:</span>
                    <span className="font-semibold text-slate-900 dark:text-white print:text-slate-900">
                      {new Date(quote.validityDate).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                    <span className="text-slate-600 dark:text-slate-300 print:text-slate-700">Status:</span>
                    <span
                      className={`font-semibold ${
                        displayStatus === "ACCEPTED"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : displayStatus === "REJECTED" || displayStatus === "EXPIRED"
                            ? "text-red-600 dark:text-red-400"
                            : "text-[#145b7d] dark:text-[#7dd3fc]"
                      }`}
                    >
                      {displayStatus}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product/Service Details */}
          <div className="p-4 sm:p-8">
            <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead>
                <tr className="border-b-2 border-slate-300 bg-slate-100/80 dark:border-white/15 dark:bg-[#081521] print:bg-slate-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 print:text-slate-700">
                    #
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 print:text-slate-700">
                    Item Description
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 print:text-slate-700">
                    HSN
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 print:text-slate-700">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 print:text-slate-700">
                    Rate (₹)
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 print:text-slate-700">
                    Amount (₹)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums dark:divide-white/10 print:divide-slate-200">
                <tr className="transition-colors hover:bg-slate-100/50 dark:hover:bg-white/[0.03]">
                  <td className="px-4 py-4 text-slate-900 dark:text-white print:text-slate-900">1</td>
                  <td className="px-4 py-4 font-medium text-slate-900 dark:text-white print:text-slate-900">
                    {product?.name ||
                      enquiry?.requirements ||
                      "Product / Service"}
                  </td>
                  <td className="px-4 py-4 text-center text-slate-600 dark:text-slate-300 print:text-slate-700">
                    {product?.hsn || "N/A"}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-900 dark:text-white print:text-slate-900">
                    {enquiry?.quantity || 1}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-900 dark:text-white print:text-slate-900">
                    {baseAmount.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-4 py-4 text-right font-medium text-slate-900 dark:text-white print:text-slate-900">
                    {baseAmount.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>

          {/* Requirements/Notes Section */}
          {enquiry?.requirements && (
            <div className="px-4 pb-6 sm:px-8 sm:pb-8">
              <div className="panel-muted p-6 print:bg-slate-50">
                <h4 className="mb-3 font-bold text-slate-900 dark:text-white print:text-slate-900">
                  Requirements / Specifications
                </h4>
                <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-300 print:text-slate-700">
                  {enquiry.requirements}
                </p>
              </div>
            </div>
          )}

          {/* Remarks Section */}
          {quote.notes && (
            <div className="px-4 pb-6 sm:px-8 sm:pb-8">
              <div className="rounded-xl border border-amber-300/60 bg-amber-50/90 p-6 dark:border-amber-500/30 dark:bg-amber-950/25 print:bg-amber-50">
                <h4 className="mb-3 font-bold text-slate-900 dark:text-amber-100 print:text-slate-900">
                  Remarks
                </h4>
                <p className="text-sm text-slate-700 dark:text-amber-100/80 print:text-slate-700">
                  {quote.notes}
                </p>
              </div>
            </div>
          )}

          {/* Totals Section */}
          <div className="px-4 pb-6 sm:px-8 sm:pb-8">
            <div className="flex justify-end">
              <div className="w-full max-w-md">
                <div className="panel-muted space-y-3 p-6 tabular-nums print:bg-slate-50">
                  <div className="flex flex-col gap-1 text-slate-600 dark:text-slate-300 sm:flex-row sm:justify-between print:text-slate-700">
                    <span>Taxable Amount</span>
                    <span className="font-medium text-slate-900 dark:text-white print:text-slate-900">
                      ₹
                      {pricing.taxableAmount?.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 text-slate-600 dark:text-slate-300 sm:flex-row sm:justify-between print:text-slate-700">
                    <span>CGST (9%)</span>
                    <span className="font-medium text-slate-900 dark:text-white print:text-slate-900">
                      ₹
                      {pricing.cgst?.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 text-slate-600 dark:text-slate-300 sm:flex-row sm:justify-between print:text-slate-700">
                    <span>SGST (9%)</span>
                    <span className="font-medium text-slate-900 dark:text-white print:text-slate-900">
                      ₹
                      {pricing.sgst?.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  {pricing.discountAmount > 0 && (
                    <div className="flex flex-col gap-1 text-emerald-700 dark:text-emerald-400 sm:flex-row sm:justify-between">
                      <span>Discount</span>
                      <span className="font-medium">
                        -₹
                        {pricing.discountAmount?.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  )}
                  <div className="mt-3 border-t-2 border-slate-300 pt-3 dark:border-white/10">
                    <div className="flex flex-col gap-1 text-lg font-bold text-slate-900 dark:text-white sm:flex-row sm:justify-between print:text-slate-900">
                      <span>Grand Total</span>
                      <span>
                        ₹
                        {pricing.grandTotal?.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                    Amount in Words:{" "}
                    {numberToWords(Math.round(pricing.grandTotal))} Rupees Only
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bank Details & Authorization */}
          <div className="grid grid-cols-1 gap-6 px-4 pb-6 sm:grid-cols-2 sm:gap-8 sm:px-8 sm:pb-8">
            <div className="panel-muted p-4 print:bg-slate-50">
              <h4 className="mb-3 font-bold text-slate-900 dark:text-white print:text-slate-900">
                Bank Details
              </h4>
              <div className="space-y-1 text-sm text-slate-600 dark:text-slate-300 print:text-slate-700">
                <div>
                  <span className="font-medium">Bank:</span> UCO Bank
                </div>
                <div className="tabular-nums">
                  <span className="font-medium">Account No:</span>{" "}
                  01230210004975
                </div>
                <div className="tabular-nums">
                  <span className="font-medium">IFSC:</span> UCBA0000123
                </div>
                <div>
                  <span className="font-medium">Branch:</span> Srinagar
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-between">
              <div className="text-left sm:text-right">
                <div className="mb-8 text-sm text-slate-600 dark:text-slate-300 print:text-slate-700">
                  Authorized Signatory
                </div>
                <div className="inline-block border-t-2 border-slate-400 pt-2 dark:border-white/10">
                  <div className="text-sm font-medium text-slate-900 dark:text-white print:text-slate-900">
                    For {seller.name}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons for Quote Decision - Hidden when printing */}
          {canDecide && (
            <div className="px-4 pb-6 sm:px-8 sm:pb-8 print:hidden">
              <div className="rounded-xl border border-[#1d6fa3]/30 bg-[#145b7d]/10 p-6 dark:border-[#38a3cc]/30 dark:bg-[#145b7d]/15">
                <h4 className="mb-4 font-bold text-slate-900 dark:text-white">Quote Actions</h4>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() => decide("ACCEPTED")}
                    disabled={actionLoading}
                    className="btn-success flex-1 rounded-lg px-6 py-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ? "Processing..." : "Accept Quote"}
                  </button>
                  <button
                    onClick={() => decide("REJECTED")}
                    disabled={actionLoading}
                    className="btn-danger flex-1 rounded-lg px-6 py-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ? "Processing..." : "Reject Quote"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {!canDecide && quote.status === "SENT" && isExpired && (
            <div className="px-4 pb-6 sm:px-8 sm:pb-8 print:hidden">
              <div className="rounded-xl border border-red-200 bg-red-50/90 p-6 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-950/25 dark:text-red-300">
                This quote has expired and can no longer be accepted or rejected.
              </div>
            </div>
          )}

          {/* Terms & Footer */}
          <div className="border-t border-slate-200 bg-slate-100/70 px-4 py-6 dark:border-white/10 dark:bg-[#081521] sm:px-8 print:border-slate-200 print:bg-slate-50">
            <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
              <p>
                <span className="font-semibold">Terms & Conditions:</span>
              </p>
              <ol className="ml-2 list-inside list-decimal space-y-1">
                <li>
                  This quotation is valid until the expiry date mentioned above.
                </li>
                <li>Prices are inclusive of all taxes as applicable.</li>
                <li>
                  Delivery timeline will be confirmed upon order confirmation.
                </li>
                <li>Subject to Srinagar jurisdiction only.</li>
                <li>
                  This is a computer generated quotation and does not require
                  signature.
                </li>
              </ol>
            </div>
            <div className="mt-6 border-t border-slate-200 pt-4 text-center dark:border-white/10 print:border-slate-200">
              <p className="text-sm text-slate-600 dark:text-slate-300 print:text-slate-700">
                Thank you for your interest! For any queries, contact us at
                enquiry@cuttingedge-enterprises.in
              </p>
            </div>
          </div>
        </div>
      </div>
    </RoleGate>
  );
}

// Helper function to convert number to words
function numberToWords(num) {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const scales = ["", "Thousand", "Lakh", "Crore"];

  if (num === 0) return "Zero";

  let words = "";
  let scaleIndex = 0;

  while (num > 0) {
    const chunk = num % 1000;
    if (chunk > 0) {
      const chunkWords = convertChunk(chunk);
      words =
        chunkWords +
        (scales[scaleIndex] ? " " + scales[scaleIndex] : "") +
        " " +
        words;
    }
    num = Math.floor(num / 1000);
    scaleIndex++;
  }

  return words.trim();

  function convertChunk(n) {
    let result = "";

    // Handle hundreds
    if (n >= 100) {
      result += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }

    // Handle tens and ones
    if (n >= 20) {
      result += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    }

    // Handle ones (including teens)
    if (n > 0) {
      result += ones[n] + " ";
    }

    return result.trim();
  }
}
