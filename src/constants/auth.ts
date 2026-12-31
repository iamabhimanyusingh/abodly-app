export const MIN_PASSWORD_LENGTH = 8;

export const ROLE_LABELS = {
  owner: "Owner",
  admin: "Admin",
  staff: "Staff",
  tenant: "Tenant",
} as const;

export const AUTH_LABELS = {
  LOGIN_TITLE: "Welcome back",
  LOGIN_SUBTITLE: "Sign in to your Abodly workspace.",
  LOGIN_BUTTON: "Sign In",
  REGISTER_OWNER_TITLE: "Get started free",
  REGISTER_OWNER_SUBTITLE: "Choose how you'll use Abodly.",
  REGISTER_OWNER_BUTTON: "Create Owner Account",
  REGISTER_TENANT_TITLE: "Create your tenant account",
  REGISTER_TENANT_SUBTITLE:
    "Invited by your landlord? Complete your profile to access your unit.",
  REGISTER_TENANT_BUTTON: "Create Tenant Account",
  SESSION_EXPIRED: "Session expired. Please sign in again.",
} as const;
