"use client";
import React, { useState } from "react";
import useRequireAuth from "@/hooks/useRequireAuth";

// Minimal global typings for runtime-injected objects
declare global {
  interface Window {
    PPaymentButtonBox?: new (config: Record<string, unknown>) => {
      render: (id: string) => void;
    };
  }
}

// small uuid fallback without external dep
function tinyUuid() {
  const gw = globalThis as unknown as {
    crypto?: { randomUUID?: () => string };
  };
  if (gw.crypto && typeof gw.crypto.randomUUID === "function") {
    return gw.crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadPayphoneScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === "undefined")
      return reject(new Error("Not in browser"));
    if (!document.getElementById("payphone-css")) {
      const link = document.createElement("link");
      link.id = "payphone-css";
      link.rel = "stylesheet";
      link.href =
        "https://cdn.payphonetodoesposible.com/box/v1.1/payphone-payment-box.css";
      document.head.appendChild(link);
    }
    // If already loaded
    if (
      typeof window !== "undefined" &&
      typeof window.PPaymentButtonBox !== "undefined"
    ) {
      resolve();
      return;
    }
    const existing = document.getElementById("payphone-js");
    if (existing) {
      // wait a bit for it to initialize
      setTimeout(() => resolve(), 300);
      return;
    }
    const script = document.createElement("script");
    script.id = "payphone-js";
    script.type = "module";
    script.src =
      "https://cdn.payphonetodoesposible.com/box/v1.1/payphone-payment-box.js";
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("No se pudo cargar el script de Payphone."));
    document.body.appendChild(script);
  });
}

const PRESET_AMOUNTS = [10, 25, 50, 100, 200, 500];

export default function RechargePage() {
  useRequireAuth();
  const [amount, setAmount] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const payphoneTokenEnv =
    process.env.NEXT_PUBLIC_PAYPHONE_TOKEN ||
    process.env.EXPO_PUBLIC_PAYPHONE_TOKEN;
  const storeIdEnv =
    process.env.NEXT_PUBLIC_PAYPHONE_STOREID ||
    process.env.EXPO_PUBLIC_PAYPHONE_STOREID;

  async function openPayphone() {
    // Clean QR-related keys
    try {
      localStorage.removeItem("payphone_to_wallet_id");
      localStorage.removeItem("payphone_amount_to_payment_id");
      localStorage.removeItem("payphone_is_qr_payment");
      sessionStorage.removeItem("payphone_to_wallet_id");
      sessionStorage.removeItem("payphone_amount_to_payment_id");
    } catch {
      // ignore
    }

    const ppDiv = document.getElementById("pp-button");
    if (ppDiv) ppDiv.innerHTML = "";
    setIsLoading(true);
    try {
      await loadPayphoneScript();
      const payphoneToken = payphoneTokenEnv;
      if (!payphoneToken) {
        alert(
          "No hay token de Payphone configurado en las variables de entorno."
        );
        setIsLoading(false);
        return;
      }
      try {
        localStorage.setItem("payphone_token", payphoneToken);
      } catch {}
      const clientTransactionId = tinyUuid();
      const payphoneConfig: Record<string, unknown> = {
        token: payphoneToken,
        clientTransactionId,
        amount: parseInt(amount || "0") * 100,
        amountWithoutTax: parseInt(amount || "0") * 100,
        currency: "USD",
        storeId: storeIdEnv,
        reference: "Recarga Beland",
      };
      if (typeof window.PPaymentButtonBox !== "undefined") {
        new window.PPaymentButtonBox(payphoneConfig).render("pp-button");
      } else {
        console.warn(
          "PPaymentButtonBox no está disponible tras cargar el script"
        );
      }
    } catch (err) {
      console.error(err);
      alert("No se pudo inicializar el widget de Payphone.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Recargar saldo</h1>
            <p className="text-sm text-gray-600">
              Selecciona un monto e inicia el pago.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600 mb-4">
              Selecciona un monto y presiona &quot;Pagar con Payphone&quot; para
              iniciar el flujo.
            </p>

            <div className="mb-4">
              <div className="flex gap-2 flex-wrap">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    className={`px-3 py-2 rounded-lg border ${
                      amount === String(amt)
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                    }`}
                    onClick={() => setAmount(String(amt))}
                  >
                    ${amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monto USD
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value.replace(/[^0-9]/g, ""))
                }
                className="w-full border border-gray-300 rounded px-3 py-2 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="0"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Método de pago
              </label>
              <div className="flex gap-2">
                <button
                  className={`px-3 py-2 rounded-lg border ${
                    selectedPaymentMethod === "PAYPHONE"
                      ? "bg-emerald-600 text-white"
                      : "bg-white text-gray-800"
                  }`}
                  onClick={() => setSelectedPaymentMethod("PAYPHONE")}
                >
                  Payphone
                </button>
              </div>
            </div>

            {selectedPaymentMethod === "PAYPHONE" && (
              <>
                <div id="pp-button" className="mb-4"></div>
                <button
                  disabled={!amount || isLoading}
                  onClick={openPayphone}
                  className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold disabled:opacity-60 hover:bg-emerald-700"
                >
                  {isLoading ? "Cargando..." : "Pagar con Payphone"}
                </button>
              </>
            )}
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
                <span className="text-sm text-gray-600">Monto</span>
                <span className="text-sm font-medium text-gray-900">
                  {amount ? `$${amount}` : "-"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Método</span>
                <span className="text-sm font-medium text-gray-900">
                  {selectedPaymentMethod || "-"}
                </span>
              </div>
            </div>

            <div className="mt-auto">
              <button
                onClick={openPayphone}
                disabled={!amount || !selectedPaymentMethod || isLoading}
                className="w-full px-4 py-3 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-60"
              >
                {isLoading ? "Procesando..." : "Iniciar pago"}
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
