"use client";
import React from "react";

export default function ReceivePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-4">Recibir Fondos</h1>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-600">
            Muestra tu QR o código para que otros usuarios te envíen Becoin.
          </p>
          {/* TODO: mostrar QR generado */}
        </div>
      </main>
    </div>
  );
}
