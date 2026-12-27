import { useEffect } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import AppRoutes from "./routes/AppRoutes";
import BackendWakeNotice from "./components/BackendWakeNotice";
import Navbar from "./components/Navbar";
import ThemeProvider from "./components/ThemeProvider";
import SpatialBackground from "./components/spatial/SpatialBackground";
import { pageVariants, pageTransition } from "./utils/animations";
import { useAuthStore } from "./store/authStore";
import { useNavigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { warmBackend } from "./api/backendWakeMonitor";

const AnimatedAppRoutes = () => {
  return (
    <AnimatePresence mode="wait">
      <Motion.div
        key="app-routes"
        variants={pageVariants}
        initial="initial"
        animate="in"
        exit="out"
        transition={pageTransition}
      >
        <AppRoutes />
      </Motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  const user = useAuthStore((state) => state.user);
  const sessionExpired = useAuthStore((state) => state.sessionExpired);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if current route is invoice page (hide navbar/footer)
  const isInvoicePage = location.pathname.includes("/invoice");

  useEffect(() => {
    if (location.pathname === "/") {
      warmBackend();
    }
  }, [location.pathname]);

  // Redirect unauthenticated users away from protected application areas.
  useEffect(() => {
    const publicRoutes = [
      "/",
      "/login",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/products-guest",
      "/services",
      "/android",
    ];
    const currentPath = window.location.pathname;

    const isPublicRoute = publicRoutes.some((route) =>
      route === "/" ? currentPath === "/" : currentPath.startsWith(route),
    );

    if (sessionExpired && !["/login", "/register"].includes(currentPath)) {
      navigate("/login?expired=true", { replace: true });
      return;
    }

    if (!user && !isPublicRoute) {
      navigate("/login", { replace: true });
    }
  }, [user, sessionExpired, navigate]);

  return (
    <ThemeProvider>
      {!isInvoicePage && <SpatialBackground />}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontSize: "14px",
          },
        }}
      />
      <BackendWakeNotice />

      <div
        className={`relative z-10 flex flex-col ${isInvoicePage ? "" : "min-h-screen"}`}
      >
        {/* Hide navbar on invoice page */}
        {!isInvoicePage && <Navbar />}

        <main className="flex-1">
          <AnimatedAppRoutes />
        </main>

        {/* Hide footer on invoice page */}
        {!isInvoicePage && (
          <footer
            className={`${
              location.pathname === "/" ? "mt-0" : "mt-12"
            } bg-white text-slate-600 transition-colors duration-300 dark:bg-gradient-to-b dark:from-[#0c1d2c] dark:to-[#08141f] dark:text-slate-300`}
          >
            <div aria-hidden="true" className="khatamband-divider opacity-90" />
            <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12">
              <div className="grid gap-10 md:grid-cols-12">
                <div className="md:col-span-5">
                  <div className="inline-flex items-center gap-3 font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    <img
                      src="/assets/brand/cutting-edge-logo.png"
                      alt="Cutting Edge Enterprises logo"
                      className="h-9 w-9 shrink-0 rounded-full object-contain"
                    />
                    <span>Cutting Edge Enterprises</span>
                  </div>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Genuine products, GeM-authorized public procurement, structured networking, SLA-backed AMC support, and custom web development across Kashmir Division.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
                  <div>
                    <p className="text-xs font-semibold text-slate-950 dark:text-white">Catalogue</p>
                    <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                      <li>
                        <a href={user ? "/products" : "/products-guest"} className="transition-colors hover:text-amber-700 dark:hover:text-amber-400">
                          All products
                        </a>
                      </li>
                      <li>
                        <a href="/services" className="transition-colors hover:text-amber-700 dark:hover:text-amber-400">
                          Services &amp; Web
                        </a>
                      </li>
                      <li>
                        <a href="/android" className="transition-colors hover:text-amber-700 dark:hover:text-amber-400">
                          Android App (APK)
                        </a>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-950 dark:text-white">Workflows</p>
                    <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                      <li>
                        <a href="/login" className="transition-colors hover:text-amber-700 dark:hover:text-amber-400">
                          Private ordering
                        </a>
                      </li>
                      <li>
                        <a href="/login" className="transition-colors hover:text-amber-700 dark:hover:text-amber-400">
                          Government / GeM
                        </a>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-950 dark:text-white">Location</p>
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      Srinagar, Jammu &amp; Kashmir
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Serving Kashmir Division institutions
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-900/10 pt-6 text-xs text-slate-500 dark:border-white/10 sm:flex-row sm:items-center">
                <span>&copy; 2026 Cutting Edge Enterprises. All rights reserved.</span>
                <span>GeM Authorized Seller · Kashmir Division</span>
              </div>
            </div>
          </footer>
        )}
      </div>
    </ThemeProvider>
  );
}
