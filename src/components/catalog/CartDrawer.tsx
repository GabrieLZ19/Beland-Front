"use client";
import React, { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { getProductById, Product } from "@/lib/api/productsApi";

export default function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { cart, setCart } = useCart();
  const [details, setDetails] = useState<Record<string, Product | null>>({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!cart) return;
      const map: Record<string, Product | null> = {};
      await Promise.all(
        cart.items.map(async (it) => {
          try {
            const p = await getProductById(it.product_id);
            if (mounted) map[it.product_id] = p;
          } catch {
            if (mounted) map[it.product_id] = null;
          }
        })
      );
      if (mounted) setDetails(map);
    })();
    return () => {
      mounted = false;
    };
  }, [cart]);

  const updateQty = (itemId: string, qty: number) => {
    setCart((c) => {
      if (!c) return c;
      const items = c.items.map((it) =>
        it.id === itemId ? { ...it, quantity: Math.max(1, qty) } : it
      );
      return { ...c, items };
    });
  };

  const removeItem = (itemId: string) => {
    setCart((c) => {
      if (!c) return c;
      const items = c.items.filter((it) => it.id !== itemId);
      return { ...c, items };
    });
  };

  const total = cart
    ? cart.items.reduce((sum, it) => {
        const p = details[it.product_id];
        const price = p
          ? typeof p.price === "number"
            ? p.price
            : Number(p.price)
          : 0;
        return sum + (Number.isFinite(price) ? price * it.quantity : 0);
      }, 0)
    : 0;

  return (
    <div
      aria-hidden={!open}
      className={`fixed top-0 right-0 h-full w-full md:w-96 bg-white shadow-xl transform transition-transform z-50 flex flex-col ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="text-lg font-semibold">Carrito</h2>
        <button
          onClick={onClose}
          className="text-gray-600 px-2 py-1 rounded hover:bg-gray-100"
        >
          Cerrar
        </button>
      </div>
      <div className="p-4 overflow-y-auto flex-1">
        {!cart || cart.items.length === 0 ? (
          <div className="text-gray-500">El carrito está vacío</div>
        ) : (
          <ul className="space-y-4">
            {cart.items.map((it) => {
              const p = details[it.product_id];
              return (
                <li
                  key={it.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                      {p && p.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="object-contain w-full h-full p-1"
                        />
                      ) : (
                        <div className="text-gray-400 text-sm">No img</div>
                      )}
                    </div>
                    <div>
                      <div className="font-medium">
                        {p ? p.name : `Producto ${it.product_id}`}
                      </div>
                      <div className="text-sm text-gray-500">
                        Cantidad: {it.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(it.id, it.quantity - 1)}
                      className={`px-2 py-1 bg-gray-200 rounded ${
                        it.quantity <= 1
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:bg-gray-300"
                      }`}
                      disabled={it.quantity <= 1}
                    >
                      -
                    </button>
                    <div className="w-10 text-center">{it.quantity}</div>
                    <button
                      onClick={() => updateQty(it.id, it.quantity + 1)}
                      className="px-2 py-1 bg-gray-200 rounded"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(it.id)}
                      className="text-red-600 ml-2"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="p-4 border-t">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold">Total</div>
          <div className="font-semibold">${total.toFixed(2)}</div>
        </div>
        <button className="w-full bg-black text-white py-2 rounded">
          Pagar
        </button>
      </div>
    </div>
  );
}
