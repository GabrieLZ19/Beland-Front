"use client";
import React, { useEffect, useState } from "react";
import useRequireAuth from "@/hooks/useRequireAuth";

declare global {
  interface Window {
    PPaymentButtonBox?: new (config: Record<string, unknown>) => {
      render: (id: string) => void;
    };
  }
}

function tinyUuid() {
  const gw = globalThis as unknown as {
    crypto?: { randomUUID?: () => string };
  };
  if (gw.crypto && typeof gw.crypto.randomUUID === "function")
    return gw.crypto.randomUUID();
  return `tx-${Date.now()}`;
}

async function loadPayphoneScript(): Promise<void> {
  if (typeof document === "undefined") return Promise.reject();
  if (!document.getElementById("payphone-js")) {
    const script = document.createElement("script");
    script.id = "payphone-js";
    script.type = "module";
    script.src =
      "https://cdn.payphonetodoesposible.com/box/v1.1/payphone-payment-box.js";
    document.body.appendChild(script);
    return new Promise((res, rej) => {
      script.onload = () => res();
      script.onerror = () => rej();
    });
  }
  return Promise.resolve();
}

export default function WalletPaymentPage() {
  useRequireAuth();
  const [paymentData, setPaymentData] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [error, setError] = useState<string | null>(null);

  const amountNum = paymentData
    ? Number((paymentData as Record<string, unknown>).amount || 0)
    : 0;

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("payphone_scanned_data");
      if (!raw) {
        setError("No hay datos de pago escaneados.");
        return;
      }
      const pd = JSON.parse(raw);
      setPaymentData(pd);
    } catch {
      setError("Datos inválidos");
    }
  }, []);

  const startPayphone = async () => {
    if (!paymentData) return;
    try {
      await loadPayphoneScript();
      const token =
        process.env.NEXT_PUBLIC_PAYPHONE_TOKEN ||
        process.env.EXPO_PUBLIC_PAYPHONE_TOKEN;
      if (!token) throw new Error("No payphone token");
      try {
        localStorage.setItem("payphone_token", token);
      } catch {}
      const amountNum =
        paymentData && paymentData.amount ? Number(paymentData.amount) : 0;
      const cfg: Record<string, unknown> = {
        token,
        clientTransactionId: tinyUuid(),
        amount: amountNum * 100,
        amountWithoutTax: amountNum * 100,
        currency: "USD",
        storeId:
          process.env.NEXT_PUBLIC_PAYPHONE_STOREID ||
          process.env.EXPO_PUBLIC_PAYPHONE_STOREID,
        reference: "Pago desde QR",
        callback: `${
          typeof window !== "undefined" ? window.location.origin : ""
        }/wallet/payphone-success`,
      };
      // render
      if (typeof window.PPaymentButtonBox !== "undefined") {
        // create container
        const el = document.getElementById("pp-button");
        if (el) el.innerHTML = "";
        new window.PPaymentButtonBox(cfg).render("pp-button");
      }
    } catch {
      setError("No se pudo iniciar Payphone");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-4">Procesar pago</h1>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        {!paymentData ? (
          <div className="bg-white p-6 rounded shadow">Cargando datos...</div>
        ) : (
          <div className="bg-white p-6 rounded shadow">
            <div className="mb-4">
              <div className="text-sm text-gray-600">Monto</div>
              <div className="text-xl font-bold">
                ${amountNum > 0 ? amountNum.toFixed(2) : "—"}
              </div>
            </div>
            <div id="pp-button" className="mb-4"></div>
            <button
              onClick={startPayphone}
              className="bg-emerald-600 text-white px-4 py-2 rounded"
            >
              Iniciar Payphone
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
