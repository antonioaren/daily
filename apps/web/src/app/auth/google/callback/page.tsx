"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { setTokens } from "@/lib/auth";
import { useAuthStore } from "@/stores/auth-store";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get("accessToken");
    const refreshToken = params.get("refreshToken");

    if (accessToken && refreshToken) {
      setTokens(accessToken, refreshToken);
      checkAuth();
      router.replace("/today");
    } else {
      router.replace("/login?error=google_auth_failed");
    }
  }, [router, checkAuth]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-navy-900">
      <p className="text-amber-light text-lg">Completing sign in...</p>
    </div>
  );
}
