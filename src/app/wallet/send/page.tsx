"use client";
import React, { useState } from "react";
import useRequireAuth from "@/hooks/useRequireAuth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import * as walletApi from "@/lib/api/walletApi";

export default function SendPage() {
  useRequireAuth();
  const router = useRouter();
  const { user } = useAuth();

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearForm = () => {
    setRecipient("");
    setAmount("");
    setNote("");
  };

  async function doTransfer() {
    setError(null);

    if (!recipient.trim()) return setError("El destinatario es requerido");
    const parsed = Number(amount);
    if (Number.isNaN(parsed) || parsed <= 0)
      return setError("Ingresa un monto válido mayor a 0");

    setLoading(true);
    try {
      await walletApi.transferBetweenUsers(
        user?.email || "",
        recipient.trim(),
        parsed
      );
      clearForm();
      router.push("/wallet/main");
    } catch (err: unknown) {
      console.error("transfer error", err);
      const msg = err instanceof Error ? err.message : "Error desconocido";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await doTransfer();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Enviar Fondos</h1>
            <p className="text-sm text-gray-600">
              Envía Becoin a otros usuarios.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white p-6 rounded-lg shadow">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Destinatario
                </label>
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Alias, email o id del usuario"
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                  disabled={loading}
                />
                <p className="text-xs text-gray-400 mt-1">
                  Ej: @usuario o correo
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Monto (Becoin)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                  disabled={loading}
                />
                <p className="text-xs text-gray-400 mt-1">
                  Asegúrate de ingresar el monto correcto
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Nota (opcional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Concepto del envío"
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                  disabled={loading}
                />
              </div>

              {error && <div className="text-sm text-red-600">{error}</div>}

              <div className="flex items-center justify-start gap-3">
                <button
                  type="button"
                  onClick={() => {
                    clearForm();
                    setError(null);
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  disabled={loading}
                >
                  Limpiar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? "Enviando..." : "Enviar"}
                </button>
              </div>
            </form>
          </div>

          <aside className="bg-white p-6 rounded-lg shadow flex flex-col gap-4">
            <div>
              <p className="text-xs text-gray-500">Resumen</p>
              <h3 className="text-lg font-semibold text-gray-900 mt-1">
                Previsualización
              </h3>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Destinatario</span>
                <span className="text-sm font-medium text-gray-900">
                  {recipient || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Monto</span>
                <span className="text-sm font-medium text-gray-900">
                  {amount ? `${amount} B` : "-"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Nota</span>
                <span className="text-sm font-medium text-gray-900">
                  {note || "-"}
                </span>
              </div>
            </div>

            <div className="mt-auto">
              <button
                onClick={() => doTransfer()}
                disabled={loading}
                className="w-full px-4 py-3 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-60"
              >
                {loading ? "Procesando..." : "Confirmar y Enviar"}
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
