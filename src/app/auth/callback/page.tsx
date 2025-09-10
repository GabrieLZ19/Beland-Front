"use client";
import React, { useEffect, useState } from "react";

export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Procesando autenticación...");

  useEffect(() => {
    // The Auth0 SDK handles the redirect if initialized in the AuthProvider.
    // This page is just a friendly landing while the provider finishes processing.
    setTimeout(() => {
      try {
        // after provider processes, redirect to home
        window.location.href = "/";
      } catch (e) {
        setMessage("Error procesando autenticación");
      }
    }, 800);
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white shadow rounded-lg p-8 text-center">
        <h1 className="text-lg font-medium">{message}</h1>
        <p className="text-sm text-gray-600 mt-2">
          Serás redirigido en breve...
        </p>
      </div>
    </main>
  );
}
