import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AndroidAppSection from "../components/AndroidAppSection";

export default function AndroidDownload() {
  return (
    <div className="min-h-[75vh] pb-16 pt-8">
      <Helmet>
        <title>Download Android App | Cutting Edge Enterprises</title>
        <meta
          name="description"
          content="Download the Cutting Edge Enterprises Android APK directly by scanning the QR code or using the direct download button."
        />
      </Helmet>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      </div>

      <AndroidAppSection />

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="rounded-3xl border border-slate-900/10 bg-white p-7 dark:border-white/10 dark:bg-[#0c1d2c] sm:p-9">
          <div className="flex items-center gap-2.5 text-slate-950 dark:text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-display text-lg font-semibold">
              Need help installing on Android?
            </h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Because the Cutting Edge Enterprises app is installed directly without the Play Store, Android may ask for one-time permission before installing the APK.
          </p>
          <ul className="mt-5 grid gap-3 text-sm text-slate-700 dark:text-slate-300 sm:grid-cols-2">
            <li className="rounded-2xl border border-slate-900/8 bg-[#f4f6f8] p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <span className="font-semibold text-slate-950 dark:text-white">
                Allow unknown apps
              </span>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                When prompted by your browser, tap Settings and enable “Allow from this source” to complete the installation.
              </p>
            </li>
            <li className="rounded-2xl border border-slate-900/8 bg-[#f4f6f8] p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <span className="font-semibold text-slate-950 dark:text-white">
                Play Protect notice
              </span>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                If Google Play Protect displays a warning for a newly distributed APK, tap “More details” and choose “Install anyway”.
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
