"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  warning: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const toastStyles: Record<string, { bg: string; icon: string; border: string }> = {
  success: {
    bg: "bg-emerald-500/[0.08]",
    border: "border-emerald-500/20",
    icon: "✓",
  },
  error: {
    bg: "bg-red-500/[0.08]",
    border: "border-red-500/20",
    icon: "✕",
  },
  info: {
    bg: "bg-blue-500/[0.08]",
    border: "border-blue-500/20",
    icon: "ℹ",
  },
  warning: {
    bg: "bg-amber-500/[0.08]",
    border: "border-amber-500/20",
    icon: "⚠",
  },
};

const iconColors: Record<string, string> = {
  success: "bg-emerald-500/20 text-emerald-400",
  error: "bg-red-500/20 text-red-400",
  info: "bg-blue-500/20 text-blue-400",
  warning: "bg-amber-500/20 text-amber-400",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => removeToast(id), toast.duration || 5000);
    },
    [removeToast]
  );

  const success = useCallback((message: string) => addToast({ type: "success", message }), [addToast]);
  const error = useCallback((message: string) => addToast({ type: "error", message }), [addToast]);
  const info = useCallback((message: string) => addToast({ type: "info", message }), [addToast]);
  const warning = useCallback((message: string) => addToast({ type: "warning", message }), [addToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, success, error, info, warning }}>
      {children}

      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-[420px]">
        {toasts.map((toast) => {
          const style = toastStyles[toast.type];
          return (
            <div
              key={toast.id}
              className={`animate-fade-in rounded-2xl p-4 px-5 border flex items-center gap-3 shadow-2xl shadow-black/40 backdrop-blur-xl ${style.bg} ${style.border}`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[12px] font-bold ${iconColors[toast.type]}`}>
                {style.icon}
              </div>
              <p className="text-[14px] text-white/80 flex-1">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-white/20 hover:text-white/50 transition-colors flex-shrink-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
