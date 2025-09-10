"use client";
import { useState, useEffect, useCallback } from "react";
import { apiGet } from "../lib/api/api";

export type CartItem = { id: string; product_id: string; quantity: number };
export type Cart = {
  id: string;
  items: CartItem[];
  total_amount?: number;
} | null;

// Module-scoped global cart and listeners so multiple hook instances stay in sync
let globalCart: Cart = null;
const listeners = new Set<(c: Cart) => void>();

function readLocalCart(): Cart {
  try {
    const raw = localStorage.getItem("cart");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalCart(c: Cart) {
  try {
    if (c) localStorage.setItem("cart", JSON.stringify(c));
    else localStorage.removeItem("cart");
  } catch {
    // ignore
  }
}

function setGlobalCart(next: Cart) {
  globalCart = next;
  writeLocalCart(globalCart);
  listeners.forEach((l) => {
    try {
      l(globalCart);
    } catch {}
  });
}

export function useCart() {
  const [cart, setCartState] = useState<Cart>(() => {
    // initialize from in-memory global or localStorage
    if (globalCart !== null) return globalCart;
    if (typeof window !== "undefined") {
      const local = readLocalCart();
      globalCart = local;
      return local;
    }
    return null;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handler = (c: Cart) => setCartState(c);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const initializeCart = useCallback(async () => {
    setLoading(true);
    try {
      const serverCart = await apiGet("/api/cart");
      setGlobalCart(serverCart);
      return serverCart;
    } catch (err) {
      console.warn("init cart failed", err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const addProduct = useCallback(async (productId: string, qty = 1) => {
    setGlobalCart(
      (() => {
        const curr = globalCart ?? { id: "local", items: [] as CartItem[] };
        // create a shallow clone
        const next: { id: string; items: CartItem[] } = {
          id: curr.id ?? "local",
          items: curr.items ? curr.items.map((i) => ({ ...i })) : [],
        };
        const found = next.items.find((i) => i.product_id === productId);
        if (found) found.quantity += qty;
        else
          next.items.push({
            id: Date.now().toString(),
            product_id: productId,
            quantity: qty,
          });
        return next;
      })()
    );
  }, []);

  // keep API compatible: setCart accepts value or updater
  type Updater = Cart | ((c: Cart) => Cart | null);
  const setCart = useCallback((updater: Updater) => {
    if (typeof updater === "function") {
      const fn = updater as (c: Cart) => Cart | null;
      const next = fn(globalCart);
      setGlobalCart(next ?? null);
    } else {
      setGlobalCart(updater ?? null);
    }
  }, []);

  return { cart, loading, initializeCart, addProduct, setCart };
}
