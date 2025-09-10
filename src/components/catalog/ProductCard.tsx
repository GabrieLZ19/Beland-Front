"use client";
import React from "react";
import { Product } from "@/lib/api/productsApi";

export default function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd?: (productId: string, qty?: number) => void;
}) {
  const handleAdd = () => {
    if (onAdd) onAdd(product.id, 1);
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow flex flex-col">
      <div className="h-44 bg-gray-100 rounded mb-3 overflow-hidden flex items-center justify-center">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="object-contain w-full h-full p-2"
          />
        ) : (
          <div className="text-gray-400">Sin imagen</div>
        )}
      </div>
      <div className="flex-1">
        <h3 className="font-medium text-lg">{product.name}</h3>
        {product.description && (
          <p className="text-sm text-gray-600 mt-2 line-clamp-3">
            {product.description}
          </p>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="font-semibold text-green-700">
          {(() => {
            const raw = product.price as unknown;
            const num = typeof raw === "number" ? raw : Number(raw ?? NaN);
            return Number.isFinite(num) ? `$${num.toFixed(2)}` : "—";
          })()}
        </div>
        <button
          onClick={handleAdd}
          className="ml-3 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
        >
          Agregar
        </button>
      </div>
    </div>
  );
}
