import { useEffect, useState } from "react";
import { MapPin, CreditCard, Truck, CheckCircle2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import RoleGate from "../../components/RoleGate";
import AddressManager from "../../components/AddressManager";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { API_URL } from "../../api/client";
import OrderSummary from "../../components/OrderSummary";
import { loadRazorpayScript } from "../../utils/loadRazorpay";
import {
  fetchRazorpayKey,
  createRazorpayOrder,
  verifyRazorpayPayment,
  reportPaymentFailed,
} from "../../api/payments";
import { checkDelivery } from "../../api/delivery";
import { Button } from "../../components/ui";
import PageHeader from "../../components/PageHeader";

export default function Checkout() {
  const navigate = useNavigate();
  const { accessToken, user } = useAuthStore();
  const { cart, fetchCart, clearCart } = useCartStore();

  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [checkingDelivery, setCheckingDelivery] = useState(false);

  useEffect(() => {
    if (!cart) fetchCart();
  }, [cart, fetchCart]);

  useEffect(() => {
    if (selectedAddress?.pincode) {
      checkPincodeDelivery(selectedAddress.pincode);
    } else {
      setDeliveryInfo(null);
    }
  }, [selectedAddress]);

  async function checkPincodeDelivery(pincode) {
    setCheckingDelivery(true);
    setError("");
    try {
      const orderTotal = cart?.pricing?.grandTotal || 0;
      const data = await checkDelivery(pincode, orderTotal);
      setDeliveryInfo(data);
    } catch (err) {
      setDeliveryInfo({
        serviceable: false,
        message: err.message || "Could not check delivery availability",
      });
    } finally {
      setCheckingDelivery(false);
    }
  }

  async function placeCODOrder() {
    if (!cart?.items?.length) return;
    if (!selectedAddress) {
      setError("Please select a delivery address");
      return;
    }

    if (deliveryInfo && !deliveryInfo.serviceable) {
      setError(deliveryInfo.message || "This pincode is not serviceable");
      return;
    }

    setPlacing(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/orders/place`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentMethod: "cod",
          pincode: selectedAddress.pincode,
          shippingAddress: `${selectedAddress.label}: ${selectedAddress.street}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pincode}, Phone: ${selectedAddress.phone}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Order failed");

      clearCart();
      navigate("/order-success", {
        replace: true,
        state: { orderId: data.orderId, paymentMethod: "cod" },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  async function handleRazorpayPayment() {
    if (!cart?.items?.length) return;
    if (!selectedAddress) {
      setError("Please select a delivery address");
      return;
    }

    if (deliveryInfo && !deliveryInfo.serviceable) {
      setError(deliveryInfo.message || "This pincode is not serviceable");
      return;
    }

    setPlacing(true);
    setError("");

    const shippingAddress = `${selectedAddress.label}: ${selectedAddress.street}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pincode}, Phone: ${selectedAddress.phone}`;

    try {
      const Razorpay = await loadRazorpayScript();
      const razorpayKey = await fetchRazorpayKey();
      const orderData = await createRazorpayOrder(selectedAddress.pincode);

      const options = {
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Cutting Edge Enterprises",
        description: "Order Payment",
        order_id: orderData.razorpayOrderId,
        handler: async function (response) {
          try {
            const verifyData = await verifyRazorpayPayment(
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              },
              shippingAddress,
            );

            clearCart();
            navigate("/order-success", {
              replace: true,
              state: {
                orderId: verifyData.orderId,
                paymentMethod: "online",
                paymentId: response.razorpay_payment_id,
              },
            });
          } catch (verifyErr) {
            setError(verifyErr.message || "Payment verification failed");
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#0c1d2c",
        },
        modal: {
          ondismiss: function () {
            setPlacing(false);
          },
        },
      };

      const rzp = new Razorpay(options);

      rzp.on("payment.failed", async function (response) {
        const errorMessage = response.error?.description || "Payment failed";
        setError(`Payment failed: ${errorMessage}`);
        setPlacing(false);

        try {
          await reportPaymentFailed({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            error: response.error,
          });
        } catch (emailErr) {
          console.error("Payment failure email failed:", emailErr);
        }
      });

      rzp.open();
    } catch (err) {
      setError(err.message || "Payment initialization failed");
      setPlacing(false);
    }
  }

  function handlePlaceOrder() {
    if (!selectedAddress) {
      setError("Please select a delivery address");
      return;
    }

    if (deliveryInfo && !deliveryInfo.serviceable) {
      setError(deliveryInfo.message || "This pincode is not serviceable");
      return;
    }

    if (paymentMethod === "cod") {
      placeCODOrder();
    } else {
      handleRazorpayPayment();
    }
  }

  const checkoutSteps = [
    { label: "Review", icon: CheckCircle2 },
    { label: "Address", icon: MapPin },
    { label: "Payment", icon: CreditCard },
    { label: "Dispatch", icon: Truck },
  ];

  return (
    <RoleGate allow={["PRIVATE"]} showFallback>
      <div className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <PageHeader
          variant="compact"
          backTo="/cart"
          backLabel="Back to cart"
          eyebrow="Secure checkout"
          title="Checkout"
          description="Confirm delivery address, choose payment method, and place your order securely."
          rightSlot={
            <div className="flex flex-wrap gap-3 sm:gap-5">
              {checkoutSteps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-amber-300">
                      <Icon size={13} />
                    </span>
                    <span className="tabular-nums-mono font-medium">
                      0{i + 1} {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          }
        />

        <div>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start">
            <div className="space-y-5">
              {/* Order Items */}
              <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Items in this order
                </h2>
                <div className="mt-4 divide-y divide-slate-900/10 dark:divide-white/10">
                  {!cart?.items?.length ? (
                    <p className="py-2 text-sm text-slate-500 dark:text-slate-400">
                      Your cart is empty.
                    </p>
                  ) : (
                    cart.items.map((item) => (
                      <div key={item.product._id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                        <p className="text-sm font-medium text-slate-950 dark:text-white">
                          {item.product.name}
                        </p>
                        <span className="tabular-nums-mono shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Qty {item.quantity}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Address */}
              <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                      Delivery address
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Select the destination address for dispatch and invoicing.
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setShowAddressModal(true)}>
                    {selectedAddress ? "Change" : "Add Address"}
                  </Button>
                </div>

                {selectedAddress ? (
                  <div className="rounded-2xl bg-[#f4f6f8] p-5 dark:bg-[#081521]">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-slate-950 dark:text-white">
                        {selectedAddress.label}
                      </span>
                      {selectedAddress.isDefault && (
                        <span className="tabular-nums-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {selectedAddress.street}
                    </p>
                    <p className="tabular-nums-mono text-sm text-slate-600 dark:text-slate-300">
                      {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                    </p>
                    <p className="tabular-nums-mono mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Phone: {selectedAddress.phone}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-white/15">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Please select a delivery address to continue.
                    </p>
                  </div>
                )}

                {checkingDelivery && (
                  <p className="mt-3 text-xs text-slate-500">Checking delivery availability...</p>
                )}

                {deliveryInfo && !checkingDelivery && (
                  <div
                    className={`mt-3 rounded-2xl px-4 py-3 text-sm ring-1 ${
                      deliveryInfo.serviceable
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900/50"
                        : "bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900/50"
                    }`}
                  >
                    {deliveryInfo.message}
                    {deliveryInfo.serviceable && deliveryInfo.distanceKm != null && (
                      <span className="tabular-nums-mono ml-2 text-xs opacity-80">
                        (~{deliveryInfo.distanceKm} km from hub)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Payment */}
              <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Payment method
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      value: "online",
                      title: "Online payment",
                      note: "Cards, UPI, net banking via Razorpay",
                    },
                    {
                      value: "cod",
                      title: "Cash on delivery",
                      note: "Pay when your order arrives",
                    },
                  ].map((option) => {
                    const active = paymentMethod === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl p-5 transition ${
                          active
                            ? "bg-slate-950 text-white ring-2 ring-slate-950 dark:bg-amber-500 dark:text-slate-950 dark:ring-amber-500"
                            : "bg-[#f4f6f8] text-slate-900 ring-1 ring-slate-900/8 hover:ring-slate-900/20 dark:bg-[#081521] dark:text-white dark:ring-white/10"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={option.value}
                          checked={active}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="mt-1 accent-amber-500"
                        />
                        <div>
                          <p className="font-display text-sm font-bold">{option.title}</p>
                          <p
                            className={`mt-1 text-xs ${
                              active
                                ? "text-slate-300 dark:text-slate-900/80"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {option.note}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="rounded-2xl bg-red-50 px-5 py-3.5 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900/50">
                  {error}
                </div>
              )}
            </div>

            {/* Sticky Summary */}
            <div className="space-y-4 lg:sticky lg:top-24">
              <OrderSummary
                deliveryCharge={deliveryInfo?.deliveryCharge || 0}
                distanceKm={deliveryInfo?.distanceKm}
              />
              <div className="rounded-2xl bg-white p-5 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                <Button
                  size="lg"
                  disabled={
                    placing ||
                    checkingDelivery ||
                    !cart?.items?.length ||
                    !selectedAddress ||
                    (deliveryInfo && !deliveryInfo.serviceable)
                  }
                  onClick={handlePlaceOrder}
                  className="w-full"
                >
                  {placing
                    ? "Processing..."
                    : paymentMethod === "cod"
                      ? "Place Order (COD)"
                      : "Pay Now"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
            <div className="flex items-center justify-between border-b border-slate-900/10 px-6 py-4 dark:border-white/10">
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Select delivery address
              </h3>
              <button
                onClick={() => setShowAddressModal(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f4f6f8] text-slate-600 transition hover:bg-slate-950 hover:text-white dark:bg-white/10 dark:text-slate-300 dark:hover:bg-amber-500 dark:hover:text-slate-950"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[calc(90vh-76px)] overflow-y-auto p-5">
              <AddressManager
                showSelector
                selectedAddressId={selectedAddress?._id}
                onSelectAddress={(address) => {
                  setSelectedAddress(address);
                  setShowAddressModal(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </RoleGate>
  );
}
