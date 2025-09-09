"use client"
import React from 'react'

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-semibold mb-6">Dashboard (skeleton)</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="col-span-2 bg-white p-6 rounded shadow">Contenido principal</div>
          <aside className="bg-white p-6 rounded shadow">Sidebar</aside>
        </div>
      </div>
    </main>
  )
}
