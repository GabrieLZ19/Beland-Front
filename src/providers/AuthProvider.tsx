"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { createAuth0Client, Auth0Client } from "@auth0/auth0-spa-js";
import { setAuthTokenGetter } from "@/lib/api/api";

export interface User {
  id: string;
  email?: string;
  full_name?: string;
  [key: string]: unknown;
}

interface AuthContextType {
  user: User | null;
  setUser: (u: User | null) => void;
  logout: () => void;
  loginWithAuth0: () => Promise<void>;
  getToken: () => Promise<string | null>;
  fetchWithAuth: (input: string, init?: RequestInit) => Promise<unknown>;
  isAuthenticated: boolean;
  authLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

const AUTH0_DOMAIN = process.env.NEXT_PUBLIC_AUTH0_DOMAIN;
const AUTH0_CLIENT_ID = process.env.NEXT_PUBLIC_AUTH0_WEB_CLIENT_ID;
const AUTH0_AUDIENCE = process.env.NEXT_PUBLIC_AUTH0_AUDIENCE;

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem("auth_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [auth0, setAuth0] = useState<Auth0Client | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem("auth_token");
    } catch {
      return false;
    }
  });
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  useEffect(() => {
    if (user) localStorage.setItem("auth_user", JSON.stringify(user));
    else localStorage.removeItem("auth_user");
  }, [user]);

  useEffect(() => {
    // init Auth0 client on mount
    let isMounted = true;
    if (!AUTH0_DOMAIN || !AUTH0_CLIENT_ID) return;
    const init = async () => {
      try {
        const client: Auth0Client = await createAuth0Client({
          domain: AUTH0_DOMAIN,
          clientId: AUTH0_CLIENT_ID,
          authorizationParams: {
            redirectUri: `${window.location.origin}/auth/callback`,
            audience: AUTH0_AUDIENCE,
            scope: "openid profile email offline_access",
          },
        });
        if (!isMounted) return;
        setAuth0(client);

        // handle redirect callback if present
        if (
          window.location.search.includes("code=") &&
          window.location.search.includes("state=")
        ) {
          try {
            await client.handleRedirectCallback();
            const token = await client.getTokenSilently();
            localStorage.setItem("auth_token", token);
            const profile = await client.getUser();
            setUser(profile as User);
            setIsAuthenticated(true);
            // remove auth params from url
            window.history.replaceState(
              {},
              document.title,
              window.location.pathname
            );
          } catch (err) {
            console.error("Auth callback handling failed", err);
          }
        } else {
          try {
            const check = await client.isAuthenticated();
            setIsAuthenticated(check);
            if (check) {
              const t = await client.getTokenSilently();
              localStorage.setItem("auth_token", t);
              const profile = await client.getUser();
              setUser(profile as User);
            }
          } catch (err) {
            console.warn("Auth check failed", err);
          }
        }
        setAuthLoading(false);
      } catch (err) {
        console.error("Auth0 init failed", err);
        setAuthLoading(false);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, []);

  const loginWithAuth0 = useCallback(async () => {
    if (!auth0) throw new Error("Auth0 not initialized");
    await auth0.loginWithRedirect();
  }, [auth0]);

  const getToken = useCallback(async (): Promise<string | null> => {
    try {
      if (auth0) {
        const token = await auth0.getTokenSilently();
        localStorage.setItem("auth_token", token);
        setIsAuthenticated(true);
        return token;
      }
      const t = localStorage.getItem("auth_token");
      return t;
    } catch (err) {
      console.warn("getToken failed", err);
      return localStorage.getItem("auth_token");
    }
  }, [auth0]);

  // register token getter so apiRequest can retrieve fresh tokens
  useEffect(() => {
    setAuthTokenGetter(getToken);
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  const fetchWithAuth = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const token = await getToken();
      const headers = new Headers(init.headers || ({} as HeadersInit));
      if (token) headers.set("Authorization", `Bearer ${token}`);
      const res = await fetch(input, { ...init, headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    [getToken]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("auth_token");
    setIsAuthenticated(false);
    // redirect to logout url at Auth0 to fully logout
    if (AUTH0_DOMAIN && AUTH0_CLIENT_ID) {
      const returnTo = window.location.origin;
      const logoutUrl = `https://${AUTH0_DOMAIN}/v2/logout?client_id=${AUTH0_CLIENT_ID}&returnTo=${encodeURIComponent(
        returnTo
      )}`;
      window.location.href = logoutUrl;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        logout,
        loginWithAuth0,
        getToken,
        fetchWithAuth,
        isAuthenticated,
        authLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
