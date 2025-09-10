import "./globals.css";
import React from "react";
import Navbar from "@/components/common/Navbar";
import { AuthProvider } from "@/providers/AuthProvider";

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
        <AuthProvider>
          <Navbar />
          <div className="min-h-[calc(100vh-64px)]">{children}</div>
        </AuthProvider>
      </body>
    </html>
  );
}
