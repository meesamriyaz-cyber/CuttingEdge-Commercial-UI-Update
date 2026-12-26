import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Package,
  ShoppingBag,
  UserRound,
  Wrench,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", to: "/admin/products", icon: Package },
  { label: "Orders", to: "/admin/orders", icon: ShoppingBag },
  { label: "Users", to: "/admin/users", icon: UserRound },
  { label: "Govt Enquiries", to: "/admin/enquiries", icon: ClipboardList },
  { label: "Quotes", to: "/admin/quotes", icon: FileText },
  { label: "Services", to: "/admin/service-enquiries", icon: Wrench },
];

export default function AdminLayout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-page px-4 py-6 sm:px-6 lg:py-8">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="relative h-fit w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-b from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-4 text-white shadow-[0_24px_60px_-32px_rgba(12,29,44,0.55)] ring-1 ring-white/10 lg:sticky lg:top-24 lg:w-64">
          <div className="mb-4 flex items-center gap-3 border-b border-white/10 px-2 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
              <BarChart3 size={19} />
            </div>
            <div className="min-w-0">
              <h3 className="font-display truncate text-sm font-semibold text-white">
                Admin Console
              </h3>
              <p className="font-mono text-xs text-slate-400">
                Operations
              </p>
            </div>
          </div>

          <nav className="flex gap-1.5 overflow-x-auto pb-1 text-sm lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                location.pathname === item.to ||
                location.pathname.startsWith(`${item.to}/`);

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-full px-3.5 py-2.5 text-sm font-medium transition lg:flex ${
                    active
                      ? "bg-amber-500 font-semibold text-slate-950"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
