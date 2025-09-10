"use client";
import React from "react";

export default function RecyclingMapWidget({
  onClick,
}: {
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg p-4 shadow cursor-pointer"
    >
      <div className="h-48 bg-gray-100 rounded flex items-center justify-center text-gray-400">
        Mapa (placeholder)
      </div>
    </div>
  );
}
