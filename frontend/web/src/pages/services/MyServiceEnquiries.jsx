import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { API_URL } from "../../api/client";
import RoleGate from "../../components/RoleGate";
import { Button } from "../../components/ui";
import PageHeader from "../../components/PageHeader";
import servicesHeaderImg from "../../assets/images/editorial/stage_workstation.jpg";

export default function MyServiceEnquiries() {
  const { accessToken } = useAuthStore();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEnquiries() {
    try {
      const res = await fetch(`${API_URL}/services/enquiry/my`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load enquiries");

      setEnquiries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnquiries();
  }, []);

  const getStatusStyle = (status) => {
    const styles = {
      NEW: "text-slate-600 dark:text-slate-300",
      IN_PROGRESS: "text-amber-700 dark:text-amber-300",
      QUOTED: "text-emerald-700 dark:text-emerald-400",
      COMPLETED: "text-amber-700 dark:text-amber-400",
      CLOSED: "text-red-600 dark:text-red-400",
    };
    return styles[status] || styles.NEW;
  };

  if (loading) {
    return (
      <RoleGate allow={["PRIVATE", "PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-[1440px] space-y-5">
            <div className="shimmer-skeleton h-48 rounded-2xl" />
            <div className="shimmer-skeleton h-36 rounded-2xl" />
            <div className="shimmer-skeleton h-36 rounded-2xl" />
          </div>
        </div>
      </RoleGate>
    );
  }

  if (error) {
    return (
      <RoleGate allow={["PRIVATE", "PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
            <p className="text-sm font-medium text-red-600 dark:text-red-300">{error}</p>
          </div>
        </div>
      </RoleGate>
    );
  }

  return (
    <RoleGate allow={["PRIVATE", "PUBLIC"]} showFallback>
      <div className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <PageHeader
          variant="compact"
          image={servicesHeaderImg}
          eyebrow="Service workflow"
          title="My Service Enquiries"
          description="Track submitted service requirements, response progress, and issued quotes."
          rightSlot={
            <div className="flex items-baseline gap-2.5">
              <span className="tabular-nums-mono text-3xl font-semibold text-amber-300">
                {enquiries.length}
              </span>
              <span className="text-xs text-slate-300">Total enquiries</span>
            </div>
          }
        />

        <div>
          {enquiries.length === 0 ? (
            <div className="rounded-2xl bg-white p-14 text-center shadow-[0_18px_50px_-30px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                No service enquiries submitted yet
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Explore our IT services, AMC plans, and web development to begin an enquiry.
              </p>
              <Button to="/services" className="mt-6">
                Browse Services
              </Button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {enquiries.map((enquiry) => (
                <div
                  key={enquiry._id}
                  className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_12px_36px_-24px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 transition hover:shadow-[0_18px_46px_-24px_rgba(12,29,44,0.18)] dark:bg-[#0c1d2c] dark:ring-white/10"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                        {enquiry.serviceNameSnapshot || enquiry.service?.name || "Service Enquiry"}
                      </h3>
                      <p className="tabular-nums-mono mt-1 text-xs text-slate-400">
                        Submitted{" "}
                        {new Date(enquiry.createdAt).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <span
                      className={`tabular-nums-mono shrink-0 text-xs font-semibold ${getStatusStyle(enquiry.status)}`}
                    >
                      {enquiry.status.replaceAll("_", " ")}
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {enquiry.requirementDetails}
                  </p>

                  <div className="mt-auto pt-6">
                    <div className="border-t border-slate-900/10 pt-4 dark:border-white/10">
                      {enquiry.status === "QUOTED" ? (
                        <Button to={`/service-quotes/enquiry/${enquiry._id}`}>
                          View Quote
                        </Button>
                      ) : (
                        <Button variant="secondary" disabled>
                          Awaiting response
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </RoleGate>
  );
}
