"use client";
import React from "react";
import Link from "next/link";
import useRequireAuth from "@/hooks/useRequireAuth";
import Wallet from "@/components/wallet/Wallet";
import ConfirmLoginModal from "@/components/ui/ConfirmLoginModal";

export default function WalletPage() {
  const { isAuthenticated, requireLogin, requestLogin, authLoading } =
    useRequireAuth();

  const [modalOpen, setModalOpen] = React.useState(false);

  React.useEffect(() => {
    setModalOpen(requireLogin);
  }, [requireLogin]);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Wallet</h1>
        <section className="grid grid-cols-1 gap-6">
          {isAuthenticated ? (
            <Wallet />
          ) : (
            !modalOpen && (
              <div className="p-6 bg-white rounded-lg shadow">
                <p className="text-gray-700 mb-4">
                  Esta sección requiere iniciar sesión para ver tu wallet.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => requestLogin()}
                    className="px-4 py-2 bg-emerald-600 text-white rounded"
                  >
                    Iniciar sesión
                  </button>
                  <Link
                    href="/"
                    className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
                  >
                    Volver al inicio
                  </Link>
                </div>
              </div>
            )
          )}
        </section>
      </main>
      {/* simple modal if auth is still loading */}
      {authLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-6 rounded">Comprobando sesión...</div>
        </div>
      )}
      <ConfirmLoginModal
        open={modalOpen}
        onConfirm={() => requestLogin()}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
