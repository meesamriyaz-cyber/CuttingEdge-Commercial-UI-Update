import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, Terminal } from "lucide-react";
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
            <Terminal className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <h2 className="font-display text-lg font-semibold">
              Publishing a new APK release
            </h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Generate a signed installable APK with Expo Application Services (EAS) and drop it into the server downloads folder or configure a hosted release link.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
{`cd frontend/mobile
npx eas-cli login
npm run build:android:apk`}
          </pre>
          <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Once built, place the file at{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800 dark:bg-white/10 dark:text-slate-200">
              frontend/web/public/downloads/cutting-edge-enterprises.apk
            </code>{" "}
            or set the{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800 dark:bg-white/10 dark:text-slate-200">
              ANDROID_APK_URL
            </code>{" "}
            environment variable. This page and the homepage QR code update automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
