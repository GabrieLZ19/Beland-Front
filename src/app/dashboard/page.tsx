"use client";
import React from "react";
import Header from "@/components/dashboard/Header";
import Sidebar from "@/components/dashboard/Sidebar";
import StatsCard from "@/components/dashboard/StatsCard";
import MainPanel from "@/components/dashboard/MainPanel";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Panel de control
        </h1>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <StatsCard title="Ventas hoy" value="$4,320" />
          <StatsCard title="Órdenes" value={128} />
          <StatsCard title="Usuarios" value={452} />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MainPanel>
              <h2 className="text-xl font-semibold mb-3">Actividad reciente</h2>
              <div className="space-y-3">
                <div className="p-4 border rounded bg-white">
                  Orden #1234 creada
                </div>
                <div className="p-4 border rounded bg-white">
                  Usuario nueva suscripción
                </div>
              </div>
            </MainPanel>
          </div>

          <div>
            <Sidebar />
          </div>
        </section>
      </main>
    </div>
  );
}
