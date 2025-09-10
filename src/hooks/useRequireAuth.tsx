"use client";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

export default function useRequireAuth(redirectToLogin = false) {
  // By default do NOT auto-redirect to login; call with `true` to keep old behaviour.
  const { isAuthenticated, loginWithAuth0, authLoading } = useAuth();
  const router = useRouter();
  const [requireLogin, setRequireLogin] = React.useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated && redirectToLogin) {
      // legacy behaviour: immediately trigger login
      loginWithAuth0().catch((e) => {
        console.error("loginWithAuth0 failed", e);
        router.push("/auth");
      });
      setRequireLogin(false);
    } else if (!isAuthenticated && !redirectToLogin) {
      // do not force login; indicate caller to prompt user
      setRequireLogin(true);
    } else {
      setRequireLogin(false);
    }
  }, [isAuthenticated, redirectToLogin, loginWithAuth0, router, authLoading]);

  return {
    isAuthenticated,
    requireLogin,
    requestLogin: loginWithAuth0,
    authLoading,
  };
}
