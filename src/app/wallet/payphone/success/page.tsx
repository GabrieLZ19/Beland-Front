"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function PayphoneSuccessPage() {
  const [status, setStatus] = useState<string>("Pendiente");
  const [loading, setLoading] = useState<boolean>(true);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [amountUsd, setAmountUsd] = useState<number | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [isPayment, setIsPayment] = useState<boolean>(false);

  useEffect(() => {
    async function confirmarTransaccion() {
      try {
        const params = new URLSearchParams(window.location.search);
        const idParam = params.get("id");
        const clientTxIdParam = params.get("clientTransactionId");
        if (!idParam || !clientTxIdParam) {
          setStatus("Parámetros inválidos en la URL");
          setLoading(false);
          return;
        }

        const finalToWalletId =
          sessionStorage.getItem("payphone_to_wallet_id") || null;
        const finalAmountPaymentId =
          sessionStorage.getItem("payphone_amount_to_payment_id") || null;
        const paymentFlag = !!finalToWalletId && !!finalAmountPaymentId;

        const payphoneToken = localStorage.getItem("payphone_token");
        const jwtToken = localStorage.getItem("auth_token");
        if (!payphoneToken) {
          setStatus("No se encontró el token de Payphone en localStorage.");
          setLoading(false);
          return;
        }

        // 1. Confirmar con Payphone
        const confirmRes = await fetch(
          "https://pay.payphonetodoesposible.com/api/button/V2/Confirm",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${payphoneToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id: Number(idParam),
              clientTxId: clientTxIdParam,
            }),
          }
        );
        const payphoneData = await confirmRes.json().catch(() => null);
        if (!payphoneData) {
          setStatus("Respuesta inválida de Payphone.");
          setLoading(false);
          return;
        }

        if (payphoneData.transactionStatus !== "Approved") {
          setStatus("Transacción rechazada o cancelada");
          // Clean some values
          localStorage.removeItem("payphone_to_wallet_id");
          localStorage.removeItem("payphone_amount_to_payment_id");
          setLoading(false);
          return;
        }

        const amountUsd = Number(payphoneData.amount) / 100;
        setAmountUsd(amountUsd);
        setReference(payphoneData.reference || null);
        setTransactionId(String(payphoneData.transactionId || ""));
        setIsPayment(paymentFlag);
        if (isNaN(amountUsd) || amountUsd <= 0) {
          setStatus("El monto recibido de Payphone es inválido.");
          setLoading(false);
          return;
        }

        const API_URL =
          process.env.NEXT_PUBLIC_API_URL ||
          process.env.EXPO_PUBLIC_API_URL ||
          "";
        type BackendResult = {
          wallet?: { becoin_balance?: number };
          becoin_balance?: number;
          message?: string;
          error?: string;
        } | null;
        let backendResult: BackendResult = null;

        if (finalToWalletId) {
          const payload: Record<string, unknown> = {
            amountUsd,
            referenceCode: payphoneData.reference,
            payphone_transactionId: payphoneData.transactionId,
            clientTransactionId: `${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 9)}`,
            wallet_id: finalToWalletId,
          };
          if (finalAmountPaymentId)
            payload.amount_payment_id = finalAmountPaymentId;

          try {
            const res = await fetch(
              `${API_URL}/wallets/purchase-recharge/${finalToWalletId}`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  ...(jwtToken ? { Authorization: `Bearer ${jwtToken}` } : {}),
                },
                body: JSON.stringify(payload),
              }
            );
            backendResult = await res.json().catch(() => null);
            try {
              sessionStorage.setItem(
                "payphone_backend_qr_response",
                JSON.stringify(backendResult)
              );
            } catch {}
          } catch (e) {
            console.warn("Error backend pago QR", e);
          }
          // Clean QR keys
          localStorage.removeItem("payphone_to_wallet_id");
          localStorage.removeItem("payphone_amount_to_payment_id");
          localStorage.removeItem("payphone_is_qr_payment");
        } else {
          const payload = {
            amountUsd,
            referenceCode: payphoneData.reference,
            payphone_transactionId: payphoneData.transactionId,
            clientTransactionId: `${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 9)}`,
          } as Record<string, unknown>;
          try {
            const res = await fetch(`${API_URL}/wallets/recharge`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(jwtToken ? { Authorization: `Bearer ${jwtToken}` } : {}),
              },
              body: JSON.stringify(payload),
            });
            backendResult = await res.json().catch(() => null);
          } catch (e) {
            console.warn("Error backend recarga", e);
          }
        }

        if (backendResult) {
          if (
            backendResult.wallet &&
            typeof backendResult.wallet.becoin_balance === "number"
          ) {
            setWalletBalance(backendResult.wallet.becoin_balance);
          } else if (typeof backendResult.becoin_balance === "number") {
            setWalletBalance(backendResult.becoin_balance);
          } else {
            let errorMsg = "Transacción rechazada o cancelada";
            if (backendResult.message)
              errorMsg = `Error backend: ${backendResult.message}`;
            else if (backendResult.error)
              errorMsg = `Error backend: ${backendResult.error}`;
            setStatus(errorMsg);
          }
        } else {
          setStatus("Transacción rechazada o cancelada");
        }

        // Save card info if provided (no encryption here to avoid adding crypto dep)
        if (payphoneData.cardToken) {
          try {
            await fetch(`${API_URL}/user-cards`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(jwtToken ? { Authorization: `Bearer ${jwtToken}` } : {}),
              },
              body: JSON.stringify({
                user_id: payphoneData.userId || null,
                email: payphoneData.email || null,
                phoneNumber: payphoneData.phoneNumber,
                documentId: payphoneData.document,
                cardBrand: payphoneData.cardBrand,
                cardType: payphoneData.cardType,
                lastDigits: payphoneData.lastDigits,
                cardToken: payphoneData.cardToken,
              }),
            });
          } catch (e) {
            console.warn("Error guardando tarjeta", e);
          }
        }

        setLoading(false);
        setTimeout(() => {
          setStatus(paymentFlag ? "Pago exitoso" : "Recarga exitosa");
          // leave the user time to read result; no forced redirect — user can click
        }, 100);
      } catch (err) {
        console.error(err);
        setStatus("Error procesando la transacción");
        setLoading(false);
      }
    }

    confirmarTransaccion();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
        {loading ? (
          <div className="flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 flex items-center justify-center rounded-full bg-emerald-50">
              <svg
                className="w-10 h-10 text-emerald-600 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Procesando transacción
              </h3>
              <p className="text-sm text-gray-500">
                Confirmando con Payphone. No cierres esta ventana.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center gap-4">
            <div className="flex items-center justify-center w-20 h-20 rounded-full bg-emerald-50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-10 h-10 text-emerald-600"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.707a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            <h3 className="text-2xl font-semibold text-gray-900">{status}</h3>

            {amountUsd !== null && (
              <div className="px-4 py-2 bg-gray-50 rounded-md">
                <div className="text-sm text-gray-500">Monto</div>
                <div className="text-lg font-medium text-gray-900">
                  ${amountUsd.toFixed(2)} USD
                </div>
              </div>
            )}

            {reference && (
              <div className="text-sm text-gray-500">
                Referencia:{" "}
                <span className="text-gray-800 font-medium">{reference}</span>
              </div>
            )}

            {transactionId && (
              <div className="text-xs text-gray-400">
                ID transacción: {transactionId}
              </div>
            )}

            {walletBalance !== null && (
              <div className="mt-2 px-4 py-2 bg-emerald-50 rounded-md">
                <div className="text-sm text-emerald-700">
                  Saldo actualizado
                </div>
                <div className="text-lg font-medium text-emerald-900">
                  {walletBalance} BeCoins
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <Link
                href="/wallet"
                className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
              >
                Abrir Wallet
              </Link>
              <Link
                href="/"
                className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
              >
                Volver al inicio
              </Link>
            </div>
            <div className="text-xs text-gray-400 mt-2">
              Si no ves el saldo actualizado, espera unos segundos y recarga la
              wallet.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
