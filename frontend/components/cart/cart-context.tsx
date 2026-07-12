"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ApiOrder, OrderStatus } from "@/lib/types";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  quantity: number;
};

export type Order = {
  id: string;
  total: number;
  items: CartItem[];
  status: OrderStatus;
  address: string;
  date: string;
};

const SHIPPING_FEE = 2.99;
const ADDRESS_STORAGE_KEY = "nomnom.deliveryAddress";

type CartContextValue = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  shipping: number;
  orderHistory: Order[];
  placeOrder: (address: string) => Promise<Order | null>;
  deliveryAddress: string;
  setDeliveryAddress: (address: string) => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

function mapApiOrder(order: ApiOrder): Order {
  return {
    id: order.id,
    total: order.total,
    status: order.status,
    address: order.address,
    date: order.createdAt,
    items: order.items.map((item) => ({
      id: item.foodId ?? item.id,
      name: item.name,
      price: item.price,
      description: "",
      image: "",
      quantity: item.quantity,
    })),
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [deliveryAddress, setDeliveryAddressState] = useState("");

  useEffect(() => {
    // Hydrating the saved delivery address from localStorage (an external
    // system) on mount; must run client-only to avoid a hydration mismatch.
    const stored = window.localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDeliveryAddressState(stored);
    }
  }, []);

  function setDeliveryAddress(address: string) {
    setDeliveryAddressState(address);
    window.localStorage.setItem(ADDRESS_STORAGE_KEY, address);
  }

  useEffect(() => {
    // Synchronizing order history with the auth token (an external system):
    // clear stale data immediately when the signed-in user changes/logs out.
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOrderHistory([]);
      return;
    }

    let cancelled = false;
    apiFetch<ApiOrder[]>("/orders/mine", { token })
      .then((orders) => {
        if (!cancelled) setOrderHistory(orders.map(mapApiOrder));
      })
      .catch(() => {
        if (!cancelled) setOrderHistory([]);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  function addItem(item: CartItem) {
    setItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.id === item.id ? { ...p, quantity: p.quantity + item.quantity } : p
        );
      }
      return [...prev, item];
    });
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }

  function updateQuantity(id: string, quantity: number) {
    setItems((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, quantity: Math.max(1, quantity) } : p))
        .filter((p) => p.quantity > 0)
    );
  }

  function clearCart() {
    setItems([]);
  }

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const shipping = items.length > 0 ? SHIPPING_FEE : 0;

  async function placeOrder(address: string): Promise<Order | null> {
    if (items.length === 0 || !user) return null;

    const order = await apiFetch<ApiOrder>("/orders", {
      method: "POST",
      token,
      body: {
        address,
        items: items.map((item) => ({ foodId: item.id, quantity: item.quantity })),
      },
    });

    const mapped = mapApiOrder(order);
    setOrderHistory((prev) => [mapped, ...prev]);
    clearCart();
    return mapped;
  }

  const value: CartContextValue = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    total,
    shipping,
    orderHistory,
    placeOrder,
    deliveryAddress,
    setDeliveryAddress,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
