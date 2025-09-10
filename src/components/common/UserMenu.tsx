"use client";
import React, { useState, useRef, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";

export default function UserMenu() {
  const { data: session } = useSession();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = session?.user as Record<string, any> | undefined;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const initials = user
    ? (user.name || user.email || "U")
        .split(" ")
        .map((s: string) => s[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  // Simple admin heuristic: email contains 'admin' or explicit flag could be added later
  const isAdmin = !!user && (user.email || "").includes("admin");

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Abrir menú de usuario"
        className="flex items-center gap-2 p-1 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
      >
        <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-semibold">
          {user ? (
            initials
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="12" cy="7" r="4" strokeWidth={2} />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5.5 20a6.5 6.5 0 0113 0"
              />
            </svg>
          )}
        </div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-44 bg-white rounded-md shadow-lg border border-gray-100 z-40">
          <div className="py-2">
            {user ? (
              <>
                <div className="px-3 py-2 text-sm text-gray-700">
                  {user.name || user.email}
                </div>
                <Link
                  href="/profile"
                  className="block px-3 py-2 text-sm hover:bg-gray-50"
                >
                  Perfil
                </Link>
                {isAdmin && (
                  <Link
                    href="/dashboard"
                    className="block px-3 py-2 text-sm hover:bg-gray-50"
                  >
                    Dashboard (admin)
                  </Link>
                )}
                <button
                  onClick={() => {
                    signOut();
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-50"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={async () => {
                    try {
                      await signIn("auth0");
                    } catch (e) {
                      console.error("login failed", e);
                    }
                    setOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                >
                  Iniciar sesión
                </button>
                <button
                  onClick={async () => {
                    try {
                      await signIn("auth0");
                    } catch (e) {
                      console.error("login failed", e);
                    }
                    setOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                >
                  Registrarse
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
