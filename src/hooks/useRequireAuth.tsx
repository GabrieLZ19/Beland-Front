"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

export default function useRequireAuth(redirectToLogin = true) {
  const { isAuthenticated, loginWithAuth0 } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated && redirectToLogin) {
      // trigger login
      loginWithAuth0().catch((e) => {
        console.error("loginWithAuth0 failed", e);
        // fallback: redirect to /auth
        router.push("/auth");
      });
    }
  }, [isAuthenticated, redirectToLogin, loginWithAuth0, router]);

  return { isAuthenticated };
}
