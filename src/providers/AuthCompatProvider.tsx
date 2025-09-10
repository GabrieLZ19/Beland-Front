"use client";
import React from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { AuthContext, User } from "./AuthProvider";
import { setAuthTokenGetter } from "@/lib/api/api";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  sub?: string | null;
};

export default function AuthCompatProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  const mappedUser = React.useMemo(() => {
    const sUser = (session?.user || {}) as SessionUser;
    if (!sUser || (!sUser.email && !sUser.name && !sUser.sub)) return null;
    return {
      id: (sUser.sub ?? sUser.email ?? "") as string,
      email: sUser.email ?? undefined,
      full_name: sUser.name ?? undefined,
    };
  }, [session]);

  const value = React.useMemo(() => {
    return {
      user: mappedUser,
      // these are noop or proxied to next-auth; kept for compatibility
      setUser: (u: User | null) => {
        // noop: provide feedback if called
        console.warn("AuthCompatProvider.setUser called (noop)", u);
      },
      logout: () => signOut(),
      loginWithAuth0: async () => {
        await signIn("auth0");
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      getToken: async () => (session as any)?.accessToken || null,
      fetchWithAuth: async (input: string, init?: RequestInit) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const token = (session as any)?.accessToken;
        const headers = new Headers(init?.headers || ({} as HeadersInit));
        if (token) headers.set("Authorization", `Bearer ${token}`);
        const res = await fetch(input, { ...(init || {}), headers });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      },
      isAuthenticated: !!mappedUser,
      authLoading: session === undefined,
    };
  }, [mappedUser, session]);

  // synchronize legacy localStorage keys and register runtime token getter
  React.useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const token = (session as any)?.accessToken as string | undefined | null;
    if (typeof window === "undefined") return;
    if (token) {
      try {
        localStorage.setItem("auth_token", token);
        if (mappedUser)
          localStorage.setItem("auth_user", JSON.stringify(mappedUser));
      } catch (e) {
        console.warn("failed to write auth tokens to localStorage", e);
      }
      // register runtime getter for api library
      setAuthTokenGetter(async () => token ?? null);
    } else {
      try {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
      } catch {
        /* ignore */
      }
      setAuthTokenGetter(null);
    }
    return () => {
      setAuthTokenGetter(null);
    };
  }, [session, mappedUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
