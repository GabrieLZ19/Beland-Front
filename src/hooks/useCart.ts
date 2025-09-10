"use client";
import { useState, useEffect, useCallback } from "react";
import { apiGet } from "../lib/api/api";

export type CartItem = { id: string; product_id: string; quantity: number };
export type Cart = { id: string; items: CartItem[]; total_amount?: number };

export function useCart() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("cart");
      if (raw) setCart(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      if (cart) localStorage.setItem("cart", JSON.stringify(cart));
      else localStorage.removeItem("cart");
    } catch {}
  }, [cart]);

  const initializeCart = useCallback(async () => {
    setLoading(true);
    try {
      const serverCart = await apiGet("/api/cart");
      setCart(serverCart);
      return serverCart;
    } catch (err) {
      console.warn("init cart failed", err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const addProduct = useCallback(async (productId: string, qty = 1) => {
    // local only for now
    setCart((c) => {
      const curr: Cart = c ?? { id: "local", items: [] };
      const found = curr.items.find((i) => i.product_id === productId);
      if (found) found.quantity += qty;
      else
        curr.items.push({
          id: Date.now().toString(),
          product_id: productId,
          quantity: qty,
        });
      return { ...curr };
    });
  }, []);

  return { cart, loading, initializeCart, addProduct, setCart };
}
