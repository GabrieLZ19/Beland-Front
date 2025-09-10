"use client";
import React, { useState } from "react";
import Link from "next/link";
import UserMenu from "@/components/common/UserMenu";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="bg-white border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-emerald-600 flex items-center justify-center text-white font-bold">
            B
          </div>
          <span className="font-semibold text-gray-900">Beland</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-gray-700 hover:text-gray-900">
            Home
          </Link>
          <Link href="/wallet" className="text-gray-700 hover:text-gray-900">
            Wallet
          </Link>
          <Link href="/community" className="text-gray-700 hover:text-gray-900">
            Comunidad
          </Link>
          <Link href="/catalog" className="text-gray-700 hover:text-gray-900">
            Catálogo
          </Link>

          <Link href="/checkout" className="text-emerald-600 font-medium">
            Checkout
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <UserMenu />
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setOpen((v) => !v)}
              className="p-2 rounded-md border"
              aria-label="Abrir menú"
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-3 flex flex-col gap-2">
            <Link href="/">Home</Link>
            <Link href="/catalog">Catálogo</Link>
            <Link href="/community">Community</Link>
            <Link href="/wallet">Wallet</Link>
            <Link href="/checkout" className="text-emerald-600">
              Checkout
            </Link>
            <div className="pt-2 border-t mt-2">
              <UserMenu />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
