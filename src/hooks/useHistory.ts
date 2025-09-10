"use client";
import { useState, useCallback } from "react";
import { getWalletTransactions } from "@/lib/api/walletApi";

type Transaction = {
  id?: string | number;
  title?: string;
  description?: string;
  amount?: number;
  date?: string;
};

export function useHistory() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWalletTransactions();
      setItems(data || []);
    } catch (err: unknown) {
      console.error("fetchHistory error", err);
      setItems([
        { title: "Orden #1234 - Pago completado" },
        { title: "Usuario A recicló 3 botellas" },
      ]);
      setError("No se pudo cargar el historial, mostrando datos locales");
    } finally {
      setLoading(false);
    }
  }, []);

  return { items, loading, error, fetchHistory };
}
