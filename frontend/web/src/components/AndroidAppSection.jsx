import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { API_URL } from "../config/apiBase";

const ENV_APK_URL = (import.meta.env.VITE_ANDROID_APK_URL || "").trim();
const DEFAULT_ANDROID_APP_URL =
  "https://expo.dev/accounts/meesamriyaz/projects/cutting-edge-mobile/builds/6313e249-3459-4aaa-92a1-d5a9e29c75d7";

function formatBytes(bytes) {
  if (!bytes || typeof bytes !== "number") return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export default function AndroidAppSection({ compact = false }) {
  const initialUrl = ENV_APK_URL || DEFAULT_ANDROID_APP_URL;
  const [info, setInfo] = useState(() => ({
    available: Boolean(initialUrl),
    url: initialUrl,
    version: "1.0.0",
    sizeBytes: null,
    updatedAt: null,
  }));
  const [loaded, setLoaded] = useState(Boolean(ENV_APK_URL));

  useEffect(() => {
    if (ENV_APK_URL) return;
    let cancelled = false;
    fetch(`${API_URL}/api/app/android`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && data.available && data.url) {
          setInfo(data);
        }
      })
      .catch(() => {
        // Keep default live EAS build URL
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const sizeLabel = formatBytes(info.sizeBytes);
  const isAvailable = Boolean(info.available && info.url);
  const isDirectApk = /\.apk(\?|$)/i.test(info.url || "");
  const isExpoBuildPage = /expo\.dev\/.*\/builds\//i.test(info.url || "");

  const steps = [
    {
      num: "01",
      title: "Scan the QR code",
      text: "Open your Android camera or QR scanner and point it at the code.",
    },
    {
      num: "02",
      title: "Download the APK",
      text: isDirectApk
        ? "Tap the link to download cutting-edge-enterprises.apk directly."
        : "Open the build link and tap Install to download the Android APK.",
    },
    {
      num: "03",
      title: "Install & sign in",
      text: "Allow installs from your browser when prompted, then open the app.",
    },
  ];

  return (
    <section
      id="android-app"
      className={
        compact
          ? "border-t border-slate-900/8 bg-[#f4f6f8] py-16 dark:border-white/10 dark:bg-[#08131d]"
          : "py-8 sm:py-12"
      }
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-3xl border border-slate-900/10 bg-white p-7 shadow-[0_24px_60px_-32px_rgba(8,20,31,0.25)] dark:border-white/10 dark:bg-gradient-to-br dark:from-[#0c1d2c] dark:via-[#102436] dark:to-[#081521] sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Copy & CTA */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-mono text-xs text-amber-700 dark:text-amber-400">
                <Smartphone className="h-3.5 w-3.5" />
                Android Mobile App · v{info.version || "1.0.0"}
              </p>

              <h2 className="font-display mt-3 text-balance text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Cutting Edge Enterprises, right on your Android phone
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                Browse genuine OEM hardware, check Kashmir pincode delivery, track orders with GST breakdowns, and manage government or service quotations with downloadable PDFs.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {isAvailable ? (
                  isDirectApk ? (
                    <a
                      href={info.url}
                      download="cutting-edge-enterprises.apk"
                      className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                    >
                      <Download className="h-4 w-4" />
                      Download APK{sizeLabel ? ` (${sizeLabel})` : ""}
                    </a>
                  ) : (
                    <a
                      href={info.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                    >
                      <Download className="h-4 w-4" />
                      Download Android App
                      <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                    </a>
                  )
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    <QrCode className="h-4 w-4" />
                    {loaded ? "APK build pending upload" : "Checking APK availability..."}
                  </span>
                )}

                {compact ? (
                  <Link
                    to="/android"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-900/12 px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
                  >
                    Install guide
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : null}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Direct signed APK
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Android 8.0+
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  No Play Store required
                </span>
              </div>
            </div>

            {/* Live QR Card */}
            <div className="flex flex-col items-center lg:col-span-5 lg:items-end">
              <div className="w-full max-w-[290px] rounded-2xl border border-slate-900/10 bg-[#f8fafc] p-5 text-center dark:border-white/10 dark:bg-white/[0.06]">
                {isAvailable ? (
                  <>
                    <div className="mx-auto inline-flex rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/8">
                      <QRCodeSVG
                        value={info.url}
                        size={196}
                        level="M"
                        includeMargin={false}
                        bgColor="#FFFFFF"
                        fgColor="#070B12"
                      />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-slate-950 dark:text-white">
                      {isDirectApk ? "Scan to download APK" : "Scan to install Android app"}
                    </p>
                    <p className="mt-1 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {isExpoBuildPage ? "expo.dev · Cutting Edge Enterprises" : info.url}
                    </p>
                  </>
                ) : (
                  <div className="flex flex-col items-center py-6">
                    <div className="flex h-44 w-44 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white dark:border-white/20 dark:bg-[#081521]">
                      <QrCode className="h-14 w-14 text-slate-400 dark:text-slate-500" />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                      QR activates after APK upload
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Build the APK with EAS and upload it to{" "}
                      <span className="font-mono">/downloads</span> or set{" "}
                      <span className="font-mono">ANDROID_APK_URL</span> to publish the live QR.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {!compact ? (
            <div className="mt-10 grid gap-4 border-t border-slate-900/8 pt-8 dark:border-white/10 sm:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-slate-900/8 bg-[#f4f6f8] p-5 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {step.num}
                  </span>
                  <h3 className="font-display mt-2 text-base font-semibold text-slate-950 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
