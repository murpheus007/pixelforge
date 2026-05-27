"use client";

/**
 * Lightweight custom toast notification system.
 * Replaces react-hot-toast to avoid npm install issues in Docker.
 */

import { useState, useEffect, createContext, useContext, useCallback } from "react";

interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error";
  icon?: string;
}

interface ToastContextType {
  success: (message: string, icon?: string) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((message: string, icon?: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type: "success", icon }]);
    setTimeout(() => removeToast(id), 4000);
  }, [removeToast]);

  const error = useCallback((message: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type: "error" }]);
    setTimeout(() => removeToast(id), 5000);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ success, error }}>
      {children}
      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl border text-sm font-medium shadow-xl backdrop-blur-md animate-slide-in-right max-w-sm ${
              t.type === "success"
                ? "bg-slate-900/90 text-slate-100 border-slate-800"
                : "bg-slate-900/90 text-rose-400 border-rose-900/50"
            }`}
            onClick={() => removeToast(t.id)}
            style={{ cursor: "pointer" }}
          >
            <span>{t.icon ? `${t.icon} ` : ""}{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
