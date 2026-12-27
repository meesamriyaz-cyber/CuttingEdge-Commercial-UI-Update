import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Heart, Menu, X, User, ClipboardList, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isInit = useAuthStore((state) => state.isInit);
  const cart = useCartStore((state) => state.cart);
  const fetchCart = useCartStore((state) => state.fetchCart);

  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isGuestCinemaHero = !user && location.pathname === "/";
  const isHeroOverlay = isGuestCinemaHero && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (isInit && user?.clientType === "PRIVATE") {
      fetchCart();
    }
  }, [fetchCart, isInit, user?._id, user?.clientType]);

  if (!isInit) return null;

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const cartCount =
    cart?.items?.reduce((count, item) => count + Number(item.quantity || 0), 0) ||
    0;

  const isHomePage = location.pathname === "/";
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";
  const isAdmin = user?.roles?.includes("admin");
  const productPath = user ? "/products" : "/products-guest";

  const baseNavItems = isAdmin
    ? []
    : user
    ? [
        { label: "Products", to: productPath, show: true },
        { label: "Services", to: "/services", show: true },
        { label: "Orders", to: "/orders", show: user.clientType === "PRIVATE" },
        { label: "Enquiries", to: "/enquiries", show: user.clientType === "PUBLIC" },
        { label: "Quotes", to: "/quotes", show: user.clientType === "PUBLIC" },
        { label: "Requests", to: "/service-enquiries", show: true },
      ].filter((item) => item.show)
    : [
        { label: "Catalogue", to: "/products-guest", show: true },
        { label: "Services", to: "/services", show: true },
      ];

  const navItems = isAuthPage || isHomePage ? [] : baseNavItems;

  const isActive = (to) =>
    location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <header
      className={`${
        isGuestCinemaHero ? "fixed inset-x-0 top-0" : "sticky top-0"
      } z-50 transition-all duration-300 ${
        isHeroOverlay
          ? "bg-gradient-to-b from-[#081521]/70 via-[#081521]/30 to-transparent"
          : "bg-[#f4f6f8]/92 backdrop-blur-xl dark:bg-[#08121b]/92"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex h-16 items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 font-display text-[15.5px] sm:text-[17px] font-semibold tracking-[-0.03em] transition-colors ${
              isHeroOverlay
                ? "text-white"
                : "text-[#0b1824] dark:text-white"
            }`}
          >
            <img
              src="/assets/brand/cutting-edge-logo.png"
              alt="Cutting Edge Enterprises logo"
              className="h-8 w-8 shrink-0 rounded-full object-contain sm:h-9 sm:w-9"
            />
            <span>Cutting Edge Enterprises</span>
          </Link>

          {/* Zone 2: Concise single-line navigation */}
          {navItems.length > 0 && (
            <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
              {navItems.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                      isHeroOverlay
                        ? active
                          ? "text-amber-300"
                          : "text-white/80 hover:text-white"
                        : active
                          ? "text-amber-700 dark:text-amber-300"
                          : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <Motion.span
                        layoutId="nav-active-underline"
                        className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-amber-500"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Theme + Account Action */}
          <div className="flex shrink-0 items-center gap-3">
            <ThemeToggle overlay={isHeroOverlay} />

            {user && !isAdmin && user.clientType === "PRIVATE" && (
              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-slate-900/12 bg-white text-slate-700 transition-colors hover:border-amber-500/50 hover:text-amber-700 dark:border-white/15 dark:bg-[#0c1d2c] dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-amber-300 md:inline-flex"
                aria-label="Cart"
              >
                <ShoppingCart className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950 tabular-nums-mono">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {user &&
              !isAdmin &&
              (user.clientType === "PRIVATE" || user.clientType === "PUBLIC") && (
                <button
                  type="button"
                  onClick={() => navigate("/wishlist")}
                  className="hidden h-9 w-9 items-center justify-center rounded-full border border-slate-900/12 bg-white text-slate-700 transition-colors hover:border-amber-500/50 hover:text-amber-700 dark:border-white/15 dark:bg-[#0c1d2c] dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-amber-300 md:inline-flex"
                  aria-label="Wishlist"
                >
                  <Heart className="h-4 w-4" />
                </button>
              )}

            <div className="hidden items-center gap-2.5 md:flex">
              {user ? (
                <>
                  <span className="hidden max-w-[120px] truncate text-sm font-medium text-slate-700 dark:text-slate-200 lg:block">
                    {user.name}
                  </span>
                  <Button variant="secondary" size="sm" onClick={handleLogout} className="rounded-full">
                    Logout
                  </Button>
                </>
              ) : (
                !isAuthPage && (
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className={`whitespace-nowrap shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                      isHeroOverlay
                        ? "bg-white text-slate-950 hover:bg-amber-400"
                        : "bg-amber-500 text-slate-950 hover:bg-amber-400"
                    }`}
                  >
                    Sign In
                  </button>
                )
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors md:hidden ${
                isHeroOverlay
                  ? "border-white/25 bg-black/30 text-white backdrop-blur-md"
                  : "border-slate-900/12 bg-white text-slate-800 dark:border-white/15 dark:bg-[#0c1d2c] dark:text-slate-100"
              }`}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {!isHeroOverlay && (
        <div aria-hidden="true" className="khatamband-divider opacity-75" />
      )}

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <Motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-slate-900/10 bg-[#f4f6f8]/98 backdrop-blur-xl dark:border-white/10 dark:bg-[#08121b]/98 md:hidden"
          >
            <div className="space-y-1.5 px-5 py-4">
              {navItems.map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => {
                    navigate(item.to);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive(item.to)
                      ? "bg-amber-50 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"
                      : "text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/5"
                  }`}
                >
                  {item.label === "Services" ? (
                    <Wrench size={17} />
                  ) : (
                    <ClipboardList size={17} />
                  )}
                  <span>{item.label}</span>
                </button>
              ))}

              {user && !isAdmin && user.clientType === "PRIVATE" && (
                <button
                  type="button"
                  onClick={() => {
                    navigate("/cart");
                    setMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/5"
                >
                  <ShoppingCart size={17} />
                  <span>Cart</span>
                  {cartCount > 0 && (
                    <span className="ml-auto rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-950 tabular-nums-mono">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}

              {user &&
                !isAdmin &&
                (user.clientType === "PRIVATE" || user.clientType === "PUBLIC") && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate("/wishlist");
                      setMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/5"
                  >
                    <Heart size={17} />
                    <span>Wishlist</span>
                  </button>
                )}

              <div className="pt-2">
                {user ? (
                  <Button
                    variant="secondary"
                    onClick={handleLogout}
                    className="w-full justify-center gap-2 rounded-full"
                  >
                    <User size={16} />
                    Logout
                  </Button>
                ) : (
                  !isAuthPage && (
                    <Button
                      onClick={() => {
                        navigate("/login");
                        setMobileMenuOpen(false);
                      }}
                      className="w-full justify-center rounded-full"
                    >
                      Sign In
                    </Button>
                  )
                )}
              </div>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
