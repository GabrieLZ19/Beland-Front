"use client";
import React, { useState, useEffect } from "react";
import { useUserBalance } from "@/hooks/useUserBalance";
import { getWalletTransactions } from "@/lib/api/walletApi";

export default function Wallet() {
  const { balance, loading } = useUserBalance();
  type Transaction = {
    id?: string | number;
    type?: string;
    amount?: number;
    title?: string;
    description?: string;
    date?: string;
    created_at?: string;
  };

  const [txs, setTxs] = useState<Transaction[]>([]);
  const [loadingTx, setLoadingTx] = useState(false);
  // amount se mantiene para referencia futura en pages

  const fetchTxs = React.useCallback(async function fetchTxs() {
    setLoadingTx(true);
    try {
      const data = await getWalletTransactions();
      // Normalizar distintas formas de respuesta del backend
      const resp: unknown = data;
      const asObj = resp as Record<string, unknown> | unknown[];
      let list: Transaction[] = [];
      if (Array.isArray(asObj)) list = asObj as Transaction[];
      else if (asObj && typeof asObj === "object") {
        const obj = asObj as Record<string, unknown>;
        if (Array.isArray(obj.data)) list = obj.data as Transaction[];
        else if (Array.isArray(obj.items)) list = obj.items as Transaction[];
        else if (Array.isArray(obj.transactions))
          list = obj.transactions as Transaction[];
        else {
          const candidates = [
            "results",
            "rows",
            "transactions",
            "items",
            "data",
          ];
          for (const k of candidates) {
            if (Array.isArray(obj[k])) {
              list = obj[k] as Transaction[];
              break;
            }
          }
        }
      }
      setTxs(list);
    } catch (err: unknown) {
      console.error("fetchTxs error", err);
      setTxs([]);
    } finally {
      setLoadingTx(false);
    }
  }, []);

  useEffect(() => {
    fetchTxs();
  }, [fetchTxs]);

  // Las acciones (recargar/enviar/recibir/cobrar) ahora se manejan en páginas separadas.

  return (
    <div className="bg-white rounded-lg p-6 shadow">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">Tu Wallet</p>
          <p className="text-3xl font-bold text-gray-900">
            {loading ? "..." : `${balance} B`}
          </p>
          <p className="text-xs text-gray-400">Becoin balance disponible</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          <a
            href="/wallet/recharge"
            className="block bg-emerald-600 text-white p-3 rounded-lg text-center shadow hover:opacity-95"
          >
            <div className="text-sm font-medium">Recargar</div>
            <div className="text-xs">Agregar saldo</div>
          </a>

          <a
            href="/wallet/send"
            className="block bg-indigo-600 text-white p-3 rounded-lg text-center shadow hover:opacity-95"
          >
            <div className="text-sm font-medium">Enviar</div>
            <div className="text-xs">Enviar a usuario</div>
          </a>

          <a
            href="/wallet/receive"
            className="block bg-blue-500 text-white p-3 rounded-lg text-center shadow hover:opacity-95"
          >
            <div className="text-sm font-medium">Recibir</div>
            <div className="text-xs">Mostrar QR</div>
          </a>

          <a
            href="/wallet/charge"
            className="block bg-yellow-500 text-white p-3 rounded-lg text-center shadow hover:opacity-95"
          >
            <div className="text-sm font-medium">Cobrar</div>
            <div className="text-xs">Crear cobro</div>
          </a>
        </div>
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-700">
          Transacciones recientes
        </h4>
        {loadingTx ? (
          <div className="text-sm text-gray-500 mt-2">Cargando...</div>
        ) : txs.length ? (
          <ul className="mt-2 space-y-2">
            {txs.map((t, i) => (
              <li
                key={i}
                className="flex items-center justify-between p-3 rounded-md hover:bg-gray-50"
              >
                <div>
                  <div className="text-sm text-gray-800">
                    {t.title || t.description || t.type}
                  </div>
                  <div className="text-xs text-gray-400">
                    {t.date || t.created_at}
                  </div>
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  {t.amount ? `${t.amount} B` : "-"}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-gray-500 mt-2">
            Sin transacciones recientes
          </div>
        )}
      </div>
    </div>
  );
}
