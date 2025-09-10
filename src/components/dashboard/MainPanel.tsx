"use client";
import React from "react";

export default function MainPanel({ children }: { children: React.ReactNode }) {
  return <div className="bg-white rounded-lg shadow p-6">{children}</div>;
}
