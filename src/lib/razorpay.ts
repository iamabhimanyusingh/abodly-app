import { RAZORPAY_CHECKOUT_SCRIPT_URL } from "@/constants/billing";

export interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolveScript) => {
    if (typeof window === "undefined") return resolveScript(false);
    if (window.Razorpay) return resolveScript(true);
    const scriptElement = document.createElement("script");
    scriptElement.src = RAZORPAY_CHECKOUT_SCRIPT_URL;
    scriptElement.async = true;
    scriptElement.onload = () => resolveScript(true);
    scriptElement.onerror = () => resolveScript(false);
    document.body.appendChild(scriptElement);
  });
}
