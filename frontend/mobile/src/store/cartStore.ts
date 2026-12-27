import { create } from "zustand";
import { calculateCartPricing } from "@shared/pricing";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export interface CartProduct {
  _id: string;
  name: string;
  price: number;
  sku?: string;
  stock?: number;
  images?: Array<string | { url?: string; secure_url?: string }>;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

export interface CartPricing {
  baseAmount: number;
  discountAmount: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  totalTax: number;
  grandTotal: number;
}

const EMPTY_PRICING: CartPricing = {
  baseAmount: 0,
  discountAmount: 0,
  taxableAmount: 0,
  cgst: 0,
  sgst: 0,
  totalTax: 0,
  grandTotal: 0,
};

interface CartState {
  items: CartItem[];
  pricing: CartPricing;
  loading: boolean;
  error: string | null;

  getItemCount: () => number;
  resetLocal: () => void;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantityDelta?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

function applyCart(items: CartItem[] = []) {
  return {
    items,
    pricing: calculateCartPricing(items) as CartPricing,
  };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  pricing: EMPTY_PRICING,
  loading: false,
  error: null,

  getItemCount: () =>
    get().items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),

  resetLocal: () => set({ items: [], pricing: EMPTY_PRICING, error: null }),

  fetchCart: async () => {
    const user = useAuthStore.getState().user;
    if (!user || user.clientType !== "PRIVATE") {
      set({ items: [], pricing: EMPTY_PRICING, loading: false, error: null });
      return;
    }

    set({ loading: true, error: null });
    try {
      const data = await apiRequest("/cart");
      const nextItems = Array.isArray(data?.cart?.items) ? data.cart.items : [];
      set(applyCart(nextItems));
    } catch (err: any) {
      set({ error: err?.message || "Failed to load cart" });
    } finally {
      set({ loading: false });
    }
  },

  addToCart: async (productId, quantityDelta = 1) => {
    const data = await apiRequest("/cart/add", {
      method: "POST",
      body: { productId, quantity: quantityDelta },
    });
    const nextItems = Array.isArray(data?.cart?.items) ? data.cart.items : [];
    set(applyCart(nextItems));
  },

  updateQuantity: async (productId, quantity) => {
    const data = await apiRequest("/cart/item", {
      method: "PATCH",
      body: { productId, quantity },
    });
    const nextItems = Array.isArray(data?.cart?.items) ? data.cart.items : [];
    set(applyCart(nextItems));
  },

  removeItem: async (productId) => {
    const data = await apiRequest("/cart/remove", {
      method: "POST",
      body: { productId },
    });
    const nextItems = Array.isArray(data?.cart?.items) ? data.cart.items : [];
    set(applyCart(nextItems));
  },

  clearCart: async () => {
    await apiRequest("/cart/clear", { method: "POST" });
    set({ items: [], pricing: EMPTY_PRICING });
  },
}));
