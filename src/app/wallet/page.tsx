"use client";
import React from "react";
import useRequireAuth from "@/hooks/useRequireAuth";
import Wallet from "@/components/wallet/Wallet";

export default function WalletPage() {
  useRequireAuth();
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Wallet</h1>
        <section className="grid grid-cols-1 gap-6">
          <Wallet />
        </section>
      </main>
    </div>
  );
}
