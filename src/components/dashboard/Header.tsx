"use client";
import React from "react";

export default function Header() {
  return (
    <header className="w-full bg-white border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-emerald-600 flex items-center justify-center text-white font-bold">
            B
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Beland</h2>
            <p className="text-xs text-gray-500">Administrador</p>
          </div>
        </div>
        <nav className="flex items-center gap-4">
          <button className="text-sm text-gray-700 hover:text-gray-900">
            Notificaciones
          </button>
          <button className="text-sm text-gray-700 hover:text-gray-900">
            Cuenta
          </button>
        </nav>
      </div>
    </header>
  );
}
