export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  GONE: 410,
  SERVICE_UNAVAILABLE: 503,
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "abodly_access_token",
  REFRESH_TOKEN: "abodly_refresh_token",
  ACTIVE_ORGANIZATION_ID: "abodly_active_org_id",
} as const;

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  ACCEPT_INVITE: "/accept-invite",
  DASHBOARD: "/dashboard",
  PROPERTIES: "/properties",
  TENANTS: "/tenants",
  LEASES: "/leases",
  MAINTENANCE: "/maintenance",
  BILLING: "/billing",
  VENDORS: "/vendors",
  TEAM: "/team",
  TENANT_PORTAL: "/tenant-portal",
  SETTINGS: "/settings",
  UNAUTHORIZED: "/unauthorized",
} as const;

export const CURRENCY_OPTIONS = [
  { value: "INR", label: "INR (₹)" },
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "GBP", label: "GBP (£)" },
] as const;

export const COMMON_LABELS = {
  CANCEL: "Cancel",
  SAVE_CHANGES: "Save changes",
  EDIT: "Edit",
  DELETE: "Delete",
  LOADING: "Loading...",
  RETRY: "Retry",
  DONE: "Done",
  COPIED: "Copied!",
  COPY_LINK: "Copy link",
  FALLBACK_ERROR: "Something went wrong. Please try again.",
  EMPTY_DASH: "—",
} as const;

export const TOAST_DURATION_MS = 4000;
