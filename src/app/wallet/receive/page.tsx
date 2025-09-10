"use client";
import React, { useEffect, useState } from "react";
import useRequireAuth from "@/hooks/useRequireAuth";
import Image from "next/image";
import * as walletApi from "@/lib/api/walletApi";
import { useAuth } from "@/providers/AuthProvider";

export default function ReceivePage() {
  useRequireAuth();
  const { user } = useAuth();
  const [qrData, setQrData] = useState<string | null>(null);
  const [rawCode, setRawCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // image ref removed — not needed with next/image

  useEffect(() => {
    let mounted = true;
    async function fetchQr() {
      setLoading(true);
      setError(null);
      try {
        // Obtener QR del backend. El endpoint puede devolver distintas formas:
        // { qr: 'data:image/png;...'} o { data: 'base64...'} o string.
        const resp: unknown = await walletApi.getWalletQR();
        if (!mounted) return;
        if (!resp) {
          setError("No se obtuvo información de QR");
          return;
        }

        if (typeof resp === "string") {
          // si es una URL o data URL
          setQrData(resp);
          setRawCode(resp);
          return;
        }

        if (typeof resp === "object") {
          const asObj = resp as Record<string, unknown>;
          // buscar claves comunes
          const candidates = ["qr", "data", "code", "payload"];
          for (const k of candidates) {
            const v = asObj[k];
            if (typeof v === "string") {
              setQrData(v);
              setRawCode(v);
              return;
            }
          }
          // Si la respuesta contiene objeto con data.url
          if (asObj.data && typeof asObj.data === "object") {
            const dd = asObj.data as Record<string, unknown>;
            if (typeof dd.url === "string") {
              setQrData(dd.url);
              setRawCode(dd.url);
              return;
            }
          }
        }

        setError("Formato de QR inesperado");
      } catch (err: unknown) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Error al obtener QR");
      } finally {
        setLoading(false);
      }
    }

    fetchQr();
    return () => {
      mounted = false;
    };
  }, [user]);

  const copyToClipboard = async () => {
    if (!rawCode) return;
    try {
      await navigator.clipboard.writeText(rawCode);
      alert("Código copiado al portapapeles");
    } catch {
      setError("No se pudo copiar al portapapeles");
    }
  };

  const downloadQr = () => {
    if (!qrData) return;
    // Si qrData es data:image, crear un link para descargar
    const link = document.createElement("a");
    link.href = qrData;
    link.download = "becoin-qr.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Recibir Fondos</h1>
            <p className="text-sm text-gray-600">
              Muestra tu QR o código para que otros usuarios te envíen Becoin.
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          {loading ? (
            <div className="text-sm text-gray-500">Cargando QR...</div>
          ) : error ? (
            <div className="text-sm text-red-600">{error}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 flex flex-col items-center gap-4">
                <div className="p-4 bg-gray-50 rounded">
                  {qrData ? (
                    // mostrar imagen si es data URL o URL
                    <div className="relative w-56 h-56">
                      <Image
                        src={qrData}
                        alt="QR Becoin"
                        fill
                        style={{ objectFit: "contain" }}
                        sizes="224px"
                      />
                    </div>
                  ) : (
                    <div className="w-56 h-56 flex items-center justify-center bg-gray-100 text-gray-500 rounded">
                      No hay QR
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-60"
                    disabled={!rawCode}
                  >
                    Copiar código
                  </button>

                  <button
                    onClick={downloadQr}
                    className="px-4 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 disabled:opacity-60"
                    disabled={!qrData}
                  >
                    Descargar QR
                  </button>
                </div>
              </div>

              <aside className="bg-white p-4 rounded border border-gray-100">
                <p className="text-xs text-gray-500">Tu código</p>
                <div className="mt-2 p-3 bg-gray-50 rounded text-sm text-gray-900 break-words">
                  {rawCode || "-"}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Comparte este código o muestra el QR para recibir fondos.
                </p>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
