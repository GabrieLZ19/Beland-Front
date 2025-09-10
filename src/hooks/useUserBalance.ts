"use client";
import { useState, useEffect, useCallback } from "react";
import { getWallet } from "@/lib/api/walletApi";

export function useUserBalance() {
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getWallet();
      setBalance(res?.becoin_balance ?? res?.balance ?? 0);
    } catch (err: unknown) {
      console.warn("fetchBalance failed", err);
      setError("No se pudo obtener el saldo");
      setBalance(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  return { balance, loading, error, refetch: fetchBalance };
}
