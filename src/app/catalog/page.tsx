"use client";
import React, { useEffect, useState } from "react";
import { getProducts, Product } from "@/lib/api/productsApi";
import ProductCard from "@/components/catalog/ProductCard";
import CartDrawer from "@/components/catalog/CartDrawer";
import { useCart } from "@/hooks/useCart";

export default function CatalogPage() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { cart, addProduct } = useCart();
  const [toast, setToast] = useState<string | null>(null);

  const handleAdd = (productId: string, qty = 1) => {
    addProduct(productId, qty);
    setToast("Producto agregado al carrito");
    setTimeout(() => setToast(null), 1800);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const resp = await getProducts({ page: 1, limit: 24 });
        if (!mounted) return;
        setProducts(resp.products || []);
      } catch (err: unknown) {
        console.error("Failed to load products", err);
        if (!mounted) return;
        const maybeErr = err as { message?: string } | undefined;
        const msg =
          maybeErr && maybeErr.message ? maybeErr.message : String(err ?? "");
        setError(msg || "Error cargando productos");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-semibold mb-6">Catálogo</h1>

        {error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading && products.length === 0
                ? [1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="bg-white p-4 rounded shadow">
                      <div className="h-40 bg-gray-100 rounded mb-3" />
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                    </div>
                  ))
                : products.map((p) => (
                    <ProductCard key={p.id} product={p} onAdd={handleAdd} />
                  ))}
            </div>
            <CartDrawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
            />
            {!drawerOpen && (
              <>
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="fixed bottom-6 right-6 bg-green-600 text-white p-3 rounded-full shadow-lg z-50 hover:bg-green-700 flex items-center justify-center"
                  aria-label="Abrir carrito"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 6h14m-6-6v6"
                    />
                  </svg>
                  {cart && cart.items.length > 0 && (
                    <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                      {cart.items.length}
                    </span>
                  )}
                </button>
                {/* QR button removed (global in layout) */}
              </>
            )}
            {toast && (
              <div className="fixed bottom-20 right-6 bg-black text-white px-3 py-2 rounded shadow z-50">
                {toast}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
