"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { HabitualManager } from "@/components/HabitualManager";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function SettingsPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-57px)]">
        <p className="text-amber-light">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      {/* Back link */}
      <Link
        href="/today"
        className="inline-flex items-center gap-2 text-amber-light hover:text-amber transition-colors"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back to planner
      </Link>

      <h1 className="text-2xl font-bold text-amber">Settings</h1>

      {/* Google Calendar Section */}
      <div className="p-6 bg-navy-800 rounded-xl border border-navy-600">
        <h2 className="text-lg font-semibold text-amber-light mb-4">
          Google Calendar
        </h2>
        <p className="text-sm text-amber-light/60 mb-4">
          Connect your Google Calendar to sync tasks with your calendar events.
        </p>
        {user?.googleConnected ? (
          <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-900/30 border border-green-700 text-green-300 font-medium rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Google Calendar Connected
          </div>
        ) : (
          <a
            href={`${API_URL}/api/auth/google`}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-700 hover:bg-navy-600 border border-navy-600 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Connect Google Calendar
          </a>
        )}
      </div>

      {/* Habitual Tasks Section */}
      <div className="p-6 bg-navy-800 rounded-xl border border-navy-600">
        <HabitualManager />
      </div>
    </div>
  );
}
