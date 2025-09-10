"use client";
import React from "react";

export default function RecyclingCard({
  bottlesRecycled = 0,
}: {
  bottlesRecycled?: number;
}) {
  return (
    <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg p-6 shadow-lg">
      <h3 className="text-lg font-semibold">Botellas recicladas</h3>
      <p className="text-4xl font-extrabold mt-3">{bottlesRecycled}</p>
      <p className="text-sm opacity-80 mt-1">Gracias por ayudar al planeta</p>
    </div>
  );
}
