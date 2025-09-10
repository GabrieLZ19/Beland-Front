"use client";
import React from "react";

export default function Sidebar() {
  return (
    <aside className="bg-white rounded-lg shadow p-6 h-full">
      <nav className="flex flex-col gap-3">
        <a className="text-gray-700 hover:text-gray-900 font-medium">Resumen</a>
        <a className="text-gray-600 hover:text-gray-800">Ordenes</a>
        <a className="text-gray-600 hover:text-gray-800">Productos</a>
        <a className="text-gray-600 hover:text-gray-800">Grupos</a>
        <a className="text-gray-600 hover:text-gray-800">Configuración</a>
      </nav>
    </aside>
  );
}
