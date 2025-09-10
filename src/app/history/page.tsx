"use client";
import React, { useEffect } from "react";
import { useHistory } from "@/hooks/useHistory";

export default function HistoryPage() {
  const { items, loading, error, fetchHistory } = useHistory();

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Historial</h1>
        </div>

        {error && <div className="mb-4 text-sm text-yellow-700">{error}</div>}

        <div className="bg-white rounded-lg shadow divide-y">
          {loading && <div className="p-4">Cargando...</div>}
          {!loading &&
            items.map((it, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-800">{it}</div>
                  <div className="text-xs text-gray-400">
                    2025-09-09 10:2{idx}
                  </div>
                </div>
                <div className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
                  {idx % 2 === 0 ? "Pago" : "Actividad"}
                </div>
              </div>
            ))}
        </div>
      </main>
    </div>
  );
}
