import "./globals.css";
import React from "react";
import Navbar from "@/components/common/Navbar";
import Link from "next/link";
import ClientProviders from "@/providers/ClientProviders";
import AuthCompatProvider from "@/providers/AuthCompatProvider";

export const metadata = {
  title: "Beland - Web",
  description: "Beland web app (migration)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-gray-50 text-gray-900">
        <ClientProviders>
          <AuthCompatProvider>
            <Navbar />
            <div className="min-h-[calc(100vh-64px)]">{children}</div>
          </AuthCompatProvider>
          {/* Floating QR button visible on main pages */}
          <Link
            href="/wallet/scan"
            aria-label="Escanear QR"
            className="fixed bottom-6 right-6 md:right-20 bg-white text-gray-800 p-3 rounded-full shadow-lg z-50 hover:bg-gray-100 flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM3 15h6v6H3z"
              />
            </svg>
          </Link>
        </ClientProviders>
      </body>
    </html>
  );
}
