"use client";
import React from "react";

export default function ChargePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-4">Crear cobro</h1>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-600">
            Crea un cobro para recibir pagos por un monto específico.
          </p>
          {/* TODO: formulario para crear cobros y compartir link/QR */}
        </div>
      </main>
    </div>
  );
}
