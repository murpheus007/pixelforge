"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * Auth guard for protected pages.
 * 
 * Dev mode (no Clerk): checks localStorage for a dev auth flag.
 * Production (Clerk configured): renders children directly (middleware handles auth).
 */

const DEV_AUTH_KEY = "pixelforge_dev_auth";

function getDevAuth(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(DEV_AUTH_KEY) === "true";
}

export function devSignIn(): void {
  localStorage.setItem(DEV_AUTH_KEY, "true");
}

export function devSignOut(): void {
  localStorage.removeItem(DEV_AUTH_KEY);
  if (typeof window !== "undefined") {
    window.location.href = "/";
  }
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (getDevAuth()) {
      setAuthorized(true);
    } else {
      setAuthorized(false);
    }
    setChecking(false);
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-400" />
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="glass-panel rounded-3xl p-10 text-center max-w-md border border-slate-800/60">
          <span className="text-5xl mb-4 block">🔐</span>
          <h2 className="text-xl font-bold text-slate-100 mb-2">Authentication Required</h2>
          <p className="text-sm text-slate-400 mb-6">
            You need to be signed in to access this page.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                devSignIn();
                window.location.reload();
              }}
              className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-3 rounded-xl font-bold transition-all hover:scale-105"
            >
              Sign In
            </button>
            <Link
              href="/"
              className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
