"use client";
import React, { useEffect, useState } from "react";

export default function PayphoneSuccessPage() {
  const [status, setStatus] = useState<string>("Pendiente");
  const [loading, setLoading] = useState<boolean>(true);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);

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
        const isPayment = !!finalToWalletId && !!finalAmountPaymentId;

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
          setStatus(isPayment ? "Pago exitoso" : "Recarga exitosa");
          setTimeout(() => {
            window.location.href = "/wallet/main";
          }, 1200);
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
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 520,
          width: "100%",
          background: "#fff",
          padding: 28,
          borderRadius: 16,
          boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        }}
      >
        {loading ? (
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 48,
                height: 48,
                border: "6px solid #e6f4ea",
                borderTop: "6px solid #f88d2a",
                borderRadius: 999,
                margin: "0 auto 12px",
                animation: "spin 1s linear infinite",
              }}
            />
            <div style={{ textAlign: "center", fontWeight: 600 }}>
              Procesando...
            </div>
            <style>{`@keyframes spin {0%{transform:rotate(0)}100%{transform:rotate(360deg)}}`}</style>
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <h2 style={{ marginBottom: 12 }}>{status}</h2>
            {walletBalance !== null && (
              <div
                style={{
                  marginTop: 12,
                  padding: 12,
                  background: "#e9faef",
                  borderRadius: 8,
                }}
              >
                <strong>Saldo actualizado: {walletBalance} BeCoins</strong>
              </div>
            )}
            <div style={{ marginTop: 18 }}>
              <small>Serás redirigido a tu billetera...</small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
