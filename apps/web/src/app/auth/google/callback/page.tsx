"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    // Cookies are already set by the server-side callback handler.
    // Just refresh auth state and redirect.
    checkAuth().then(() => {
      router.replace("/today");
    });
  }, [router, checkAuth]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-navy-900">
      <p className="text-amber-light text-lg">Completing sign in...</p>
    </div>
  );
}
