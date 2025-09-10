"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import useRequireAuth from "@/hooks/useRequireAuth";
import * as walletApi from "@/lib/api/walletApi";

export default function ChargePage() {
  useRequireAuth();
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);
  const [amounts, setAmounts] = useState<Array<Record<string, unknown>>>([]);
  const [presets, setPresets] = useState<Array<Record<string, unknown>>>([]);
  const [loadingList, setLoadingList] = useState(false);
  const pollingRef = useRef<number | null>(null);

  const clear = () => {
    setAmount("");
    setDescription("");
    setResult(null);
    setError(null);
  };

  const handleCreate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    const parsed = Number(amount);
    if (Number.isNaN(parsed) || parsed <= 0)
      return setError("Ingresa un monto válido > 0");
    setLoading(true);
    try {
      const resp = await walletApi.createAmountToPayment(parsed);
      setResult(resp);
      // refresh lists after creating
      await fetchLists();
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Error al crear cobro");
    } finally {
      setLoading(false);
    }
  };

  // Conversion helper (same as legacy): 1 BeCoin = 0.05 USD => ceil(usd / 0.05)
  const convertUSDToBeCoins = (usdAmount: number): number => {
    const VALUE_USD = 0.05;
    return Math.ceil(usdAmount / VALUE_USD);
  };

  const fetchLists = useCallback(async () => {
    setLoadingList(true);
    try {
      const [a, p] = await Promise.all([
        walletApi.getAmountsToPayment(),
        walletApi.getPresetAmounts(),
      ]);
      setAmounts(Array.isArray(a) ? a : []);
      setPresets(Array.isArray(p) ? p : []);
    } catch (err) {
      console.error("Error fetching lists", err);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    // initial load
    fetchLists();
    // polling every 10s
    pollingRef.current = window.setInterval(() => {
      fetchLists();
    }, 10000) as unknown as number;
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [fetchLists]);

  const handleDeleteAmount = async (id?: string) => {
    if (!id) return;
    try {
      await walletApi.deleteAmountToPayment(String(id));
      fetchLists();
    } catch (err) {
      console.error("delete amount", err);
    }
  };

  const handleCreatePreset = async (presetAmount?: number) => {
    if (!presetAmount || Number.isNaN(presetAmount) || presetAmount <= 0)
      return;
    try {
      await walletApi.createPresetAmount({ amount: presetAmount });
      fetchLists();
    } catch (err) {
      console.error("create preset", err);
    }
  };

  const handleDeletePreset = async (id?: string) => {
    if (!id) return;
    try {
      await walletApi.deletePresetAmount(String(id));
      fetchLists();
    } catch (err) {
      console.error("delete preset", err);
    }
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      const text = typeof result === "string" ? result : JSON.stringify(result);
      await navigator.clipboard.writeText(text);
      alert("Información copiada al portapapeles");
    } catch {
      setError("No se pudo copiar la información");
    }
  };

  const downloadQrIfPresent = () => {
    // buscar un campo común que contenga QR (qr, data.qr, url, qr_url)
    if (!result) return;
    const asObj =
      typeof result === "object" && result !== null
        ? (result as Record<string, unknown>)
        : {};
    const maybe =
      (asObj.qr as string) ||
      (asObj.qr_url as string) ||
      ((asObj.data as Record<string, unknown>)?.qr as string) ||
      ((asObj.data as Record<string, unknown>)?.url as string) ||
      null;
    if (!maybe) return setError("No se encontró QR en la respuesta");
    const href = maybe as string;
    const a = document.createElement("a");
    a.href = href;
    a.download = "becoin-charge-qr.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Crear cobro</h1>
            <p className="text-sm text-gray-600">
              Genera un cobro para solicitar pagos a otros usuarios.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white p-6 rounded-lg shadow">
            <form onSubmit={handleCreate} className="space-y-4">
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
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                  placeholder="0.00"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Descripción (opcional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                  placeholder="Concepto del cobro"
                  disabled={loading}
                />
              </div>

              {error && <div className="text-sm text-red-600">{error}</div>}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={clear}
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
                  {loading ? "Creando..." : "Crear cobro"}
                </button>
              </div>
            </form>
          </div>

          <aside className="bg-white p-6 rounded-lg shadow flex flex-col gap-4">
            <div>
              <p className="text-xs text-gray-500">Resultado</p>
              <h3 className="text-lg font-semibold text-gray-900 mt-1">
                Vista previa
              </h3>
            </div>

            {result ? (
              <div className="flex flex-col gap-3">
                <div className="text-sm text-gray-600">
                  Respuesta del servidor:
                </div>
                <pre className="text-xs bg-gray-50 p-2 rounded text-gray-800 max-h-40 overflow-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>

                <div className="flex gap-2">
                  <button
                    onClick={copyResult}
                    className="px-3 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                  >
                    Copiar
                  </button>
                  <button
                    onClick={downloadQrIfPresent}
                    className="px-3 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200"
                  >
                    Descargar QR
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                No hay cobros creados aún. Crea uno para ver detalles.
              </div>
            )}

            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-700">Presets</h4>
              {loadingList && (
                <div className="text-xs text-gray-400">Actualizando...</div>
              )}
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => handleCreatePreset(5)}
                  className="px-2 py-1 bg-gray-100 rounded text-sm"
                >
                  $5
                </button>
                <button
                  onClick={() => handleCreatePreset(10)}
                  className="px-2 py-1 bg-gray-100 rounded text-sm"
                >
                  $10
                </button>
                <button
                  onClick={() => handleCreatePreset(20)}
                  className="px-2 py-1 bg-gray-100 rounded text-sm"
                >
                  $20
                </button>
              </div>

              <div className="mt-3 space-y-2 max-h-32 overflow-auto">
                {presets.length === 0 ? (
                  <div className="text-xs text-gray-500">No hay presets</div>
                ) : (
                  presets.map((p) => {
                    const amountVal = Number(
                      (p as Record<string, unknown>)?.amount ?? 0
                    );
                    const idVal = String(
                      (p as Record<string, unknown>)?.id ?? ""
                    );
                    return (
                      <div
                        key={idVal || JSON.stringify(p)}
                        className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded"
                      >
                        <div>
                          {String(amountVal)} USD ·{" "}
                          {convertUSDToBeCoins(amountVal)} BeCoins
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDeletePreset(idVal)}
                            className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-700">
                Historial de montos
              </h4>
              <div className="mt-2 space-y-2 max-h-40 overflow-auto">
                {amounts.length === 0 ? (
                  <div className="text-xs text-gray-500">No hay montos</div>
                ) : (
                  amounts.map((a) => {
                    const amountVal = Number(
                      (a as Record<string, unknown>)?.amount ?? 0
                    );
                    const idVal = String(
                      (a as Record<string, unknown>)?.id ?? ""
                    );
                    const tokenVal = String(
                      (a as Record<string, unknown>)?.token ??
                        (a as Record<string, unknown>)?.qr_token ??
                        ""
                    );
                    return (
                      <div
                        key={idVal || JSON.stringify(a)}
                        className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded"
                      >
                        <div>
                          {String(amountVal)} USD ·{" "}
                          {convertUSDToBeCoins(amountVal)} BeCoins
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              if (!tokenVal)
                                return alert("No hay token para este cobro");
                              walletApi
                                .getWalletQRWithToken(tokenVal)
                                .then((r) => {
                                  const rr = r as Record<string, unknown>;
                                  const maybeQr =
                                    typeof rr.qr === "string"
                                      ? rr.qr
                                      : typeof rr.qr_url === "string"
                                      ? rr.qr_url
                                      : typeof (
                                          rr.data as Record<string, unknown>
                                        )?.qr === "string"
                                      ? ((rr.data as Record<string, unknown>)
                                          .qr as string)
                                      : undefined;
                                  if (maybeQr) {
                                    const el = document.createElement("a");
                                    el.href = maybeQr;
                                    el.download = "becoin-charge-qr.png";
                                    document.body.appendChild(el);
                                    el.click();
                                    el.remove();
                                  } else alert("No se encontró QR");
                                });
                            }}
                            className="px-2 py-1 bg-gray-100 rounded text-xs"
                          >
                            QR
                          </button>
                          <button
                            onClick={() => handleDeleteAmount(idVal)}
                            className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
