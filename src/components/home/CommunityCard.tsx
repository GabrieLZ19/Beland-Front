"use client";
import React from "react";
import Link from "next/link";

export default function CommunityCard() {
  return (
    <Link href="/community" className="block">
      <div className="bg-white rounded-lg p-6 shadow hover:shadow-lg transition-shadow">
        <h3 className="text-lg font-semibold text-gray-900">Comunidad</h3>
        <p className="text-sm text-gray-600 mt-2">
          Conoce a los miembros más activos y participa en grupos locales.
        </p>
        <div className="mt-4">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
            Ver comunidad
          </span>
        </div>
      </div>
    </Link>
  );
}
