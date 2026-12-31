"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";

import { TOAST_DURATION_MS } from "@/constants/common";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  toastId: string;
  toastMessage: string;
  toastVariant: ToastVariant;
}

interface ToastContextValue {
  showToast: (toastMessage: string, toastVariant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_VARIANT_STYLES: Record<ToastVariant, string> = {
  success:
    "border-emerald-500/30 bg-success-bg text-emerald-900 dark:text-emerald-200",
  error: "border-error/30 bg-error-bg text-error dark:text-red-300",
  info: "border-primary/30 bg-primary-container text-on-primary-container",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toastList, setToastList] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((targetId: string) => {
    setToastList((previousList) =>
      previousList.filter((toastItem) => toastItem.toastId !== targetId)
    );
  }, []);

  const showToast = useCallback(
    (toastMessage: string, toastVariant: ToastVariant = "info") => {
      const toastId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToastList((previousList) => [
        ...previousList,
        { toastId, toastMessage, toastVariant },
      ]);
      setTimeout(() => dismissToast(toastId), TOAST_DURATION_MS);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex max-w-sm flex-col gap-2"
      >
        {toastList.map((toastItem) => {
          const IconComponent =
            toastItem.toastVariant === "success"
              ? CheckCircle2
              : toastItem.toastVariant === "error"
                ? AlertCircle
                : Info;
          return (
            <div
              key={toastItem.toastId}
              role="status"
              className={cn(
                "pointer-events-auto flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-lg",
                TOAST_VARIANT_STYLES[toastItem.toastVariant]
              )}
            >
              <IconComponent className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="flex-1 font-medium">{toastItem.toastMessage}</p>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(toastItem.toastId)}
                className="rounded p-0.5 opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const toastContext = useContext(ToastContext);
  if (!toastContext) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return toastContext;
}
