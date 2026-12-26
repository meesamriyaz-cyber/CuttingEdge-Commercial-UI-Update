import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Package } from "lucide-react";
import RoleGate from "../../components/RoleGate";
import CartItem from "./CartItem";
import OrderSummary from "../../components/OrderSummary";
import ProductRecommendations from "../../components/ProductRecommendations";
import { useCartStore } from "../../store/cartStore";
import { Button } from "../../components/ui";
import PageHeader from "../../components/PageHeader";

export default function Cart() {
  const navigate = useNavigate();

  const {
    cart,
    loading,
    error,
    fetchCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  if (loading) {
    return (
      <RoleGate allow={["PRIVATE"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-[1440px] space-y-5">
            <div className="shimmer-skeleton h-40 rounded-2xl" />
            <div className="shimmer-skeleton h-32 rounded-2xl" />
          </div>
        </div>
      </RoleGate>
    );
  }

  if (error) {
    return (
      <RoleGate allow={["PRIVATE"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
            <p className="text-sm font-medium text-red-600 dark:text-red-300">{error}</p>
          </div>
        </div>
      </RoleGate>
    );
  }

  const itemCount = cart?.items?.reduce((count, item) => count + item.quantity, 0) || 0;
  const lineItemCount = cart?.items?.length || 0;
  const singleCartItem = lineItemCount === 1 ? cart.items[0] : null;

  return (
    <RoleGate allow={["PRIVATE"]} showFallback>
      <div className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <PageHeader
          variant="compact"
          eyebrow="Private checkout"
          title="Shopping cart"
          description="Review your selected hardware, adjust quantities, and continue to delivery and payment."
          rightSlot={
            <div className="flex items-baseline gap-2.5">
              <span className="tabular-nums-mono text-3xl font-semibold text-amber-300">
                {itemCount}
              </span>
              <span className="text-xs text-slate-300">
                {itemCount === 1 ? "item" : "items"}
              </span>
            </div>
          }
        />

        <div>
          {!cart?.items?.length ? (
            <div className="rounded-2xl bg-white p-14 text-center shadow-[0_18px_50px_-30px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#f2f5f8] dark:bg-white/10">
                <Package className="h-9 w-9 text-slate-400" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                Your cart is empty
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Add products from the catalogue to start checkout.
              </p>
              <Button onClick={() => navigate("/products")} className="mt-6">
                Browse Products
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start">
                <div className="space-y-4">
                  {cart.items.map((item) => (
                    <CartItem
                      key={item.product._id}
                      item={item}
                      onIncrease={() => updateQuantity(item.product._id, 1)}
                      onDecrease={() => updateQuantity(item.product._id, -1)}
                      onRemove={() => removeItem(item.product._id)}
                    />
                  ))}
                </div>

                <div className="space-y-4 lg:sticky lg:top-24">
                  <OrderSummary />

                  <div className="space-y-3 rounded-2xl bg-white p-5 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                    <Button
                      onClick={() => navigate("/checkout")}
                      className="w-full gap-2"
                      size="lg"
                    >
                      Proceed to Checkout
                      <ArrowRight size={16} />
                    </Button>

                    <Button variant="secondary" onClick={clearCart} className="w-full">
                      Clear Cart
                    </Button>
                  </div>
                </div>
              </div>

              {singleCartItem && (
                <ProductRecommendations
                  className="mt-12"
                  title="Related picks for your cart"
                  description="Useful items from the same category and popular alternatives to complete your order."
                  relatedCategory={singleCartItem.product?.category}
                  excludeProductIds={[singleCartItem.product?._id]}
                />
              )}
            </>
          )}
        </div>
      </div>
    </RoleGate>
  );
}
