import { HTTP_STATUS, STORAGE_KEYS } from "@/constants/common";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1"
).replace(/\/+$/, "");

const ACCESS_KEY = STORAGE_KEYS.ACCESS_TOKEN;
const REFRESH_KEY = STORAGE_KEYS.REFRESH_TOKEN;
const ORG_KEY = STORAGE_KEYS.ACTIVE_ORGANIZATION_ID;

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_KEY);
}

export function getActiveOrgId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ORG_KEY);
}

export function setTokens(access: string, refresh?: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_KEY, access);
  if (refresh) {
    window.localStorage.setItem(REFRESH_KEY, refresh);
  }
}

export function setActiveOrgId(orgId: string | null) {
  if (typeof window === "undefined") return;
  if (orgId) {
    window.localStorage.setItem(ORG_KEY, orgId);
  } else {
    window.localStorage.removeItem(ORG_KEY);
  }
}

export function clearAuthStorage() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
  window.localStorage.removeItem(ORG_KEY);
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${BASE_URL}/auth/refresh/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh }),
        });
        if (!res.ok) return null;
        const data = (await res.json()) as { access?: string; refresh?: string };
        if (!data.access) return null;
        setTokens(data.access, data.refresh);
        return data.access;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function parseErrorDetail(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  const record = data as Record<string, unknown>;
  if (typeof record.detail === "string") return record.detail;
  const entries = Object.entries(record);
  if (entries.length === 0) return fallback;
  return entries
    .map(([key, value]) => {
      const text = Array.isArray(value) ? value.join(", ") : String(value);
      return `${key}: ${text}`;
    })
    .join(" | ");
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuth?: boolean;
  skipOrg?: boolean;
  isMultipart?: boolean;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
  hasRetried = false
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const isOrgScopedAuthPath =
    normalizedPath.startsWith("/auth/members") ||
    normalizedPath.startsWith("/auth/organization") ||
    (normalizedPath.startsWith("/auth/invites") &&
      !normalizedPath.startsWith("/auth/invites/accept"));
  const isAuthPath = normalizedPath.startsWith("/auth/") && !isOrgScopedAuthPath;
  const headers = new Headers(options.headers);

  if (!options.isMultipart && options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (!options.skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  if (!options.skipOrg && !isAuthPath) {
    const orgId = getActiveOrgId();
    if (orgId) {
      headers.set("X-Organization-ID", orgId);
    }
  }

  const fetchBody =
    options.body === undefined
      ? undefined
      : options.isMultipart
        ? (options.body as FormData)
        : JSON.stringify(options.body);

  const response = await fetch(`${BASE_URL}${normalizedPath}`, {
    ...options,
    headers,
    body: fetchBody,
  });

  if (
    response.status === HTTP_STATUS.UNAUTHORIZED &&
    !options.skipAuth &&
    !hasRetried &&
    !normalizedPath.startsWith("/auth/login") &&
    !normalizedPath.startsWith("/auth/refresh")
  ) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return request<T>(path, options, true);
    }
    clearAuthStorage();
    if (unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError("Session expired. Please sign in again.", HTTP_STATUS.UNAUTHORIZED);
  }

  if (response.status === HTTP_STATUS.NO_CONTENT) {
    return undefined as T;
  }

  let data: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message = parseErrorDetail(data, `Request failed with status ${response.status}`);
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T = void>(path: string, options?: Omit<RequestOptions, "method">) =>
    request<T>(path, { ...options, method: "DELETE" }),
  upload: <T>(path: string, formData: FormData, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body: formData, isMultipart: true }),
};
