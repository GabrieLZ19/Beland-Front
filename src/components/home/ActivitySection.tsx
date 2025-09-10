"use client";
import React from "react";
import Link from "next/link";

export default function ActivitySection({
  activities = [] as string[],
}: {
  activities?: string[];
}) {
  const list = activities.length
    ? activities
    : ["Usuario A recicló 3 botellas", "Orden #1234 completada"];

  return (
    <div className="bg-white rounded-lg p-6 shadow">
      <div className="flex items-start justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Actividad reciente
        </h3>
        <div>
          <Link href="/history" className="">
            <button
              className="text-sm text-emerald-600 font-medium hover:underline"
              aria-label="Ver historial completo"
            >
              Historial
            </button>
          </Link>
        </div>
      </div>

      <ul className="mt-4 space-y-3">
        {list.map((a, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-3 p-3 rounded-md hover:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold">
                A
              </div>
              <div>
                <div className="text-sm text-gray-800">{a}</div>
                <div className="text-xs text-gray-400">Hace 2 horas</div>
              </div>
            </div>
            <div className="text-xs text-gray-500">Detalle</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
