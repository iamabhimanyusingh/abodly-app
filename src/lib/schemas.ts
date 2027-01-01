import { z } from "zod";

const DecimalValue = z.union([z.string(), z.number()]);

// ── Auth ────────────────────────────────────────────────────────────────────

export const OrganizationSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  currency: z.string().default("INR"),
  timezone: z.string().default("Asia/Kolkata"),
  is_active: z.boolean().default(true),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Organization = z.infer<typeof OrganizationSchema>;

export const OrganizationMemberSchema = z.object({
  id: z.string(),
  organization: OrganizationSchema,
  role: z.enum(["owner", "admin", "staff", "tenant"]),
  is_active: z.boolean(),
  joined_at: z.string(),
});
export type OrganizationMember = z.infer<typeof OrganizationMemberSchema>;

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  full_name: z.string(),
  phone: z.string().optional().default(""),
  is_active: z.boolean().default(true),
  created_at: z.string(),
  updated_at: z.string(),
  memberships: z.array(OrganizationMemberSchema).default([]),
});
export type User = z.infer<typeof UserSchema>;

export const AuthTokensSchema = z.object({
  access: z.string(),
  refresh: z.string(),
});
export type AuthTokens = z.infer<typeof AuthTokensSchema>;

export const RegisterResponseSchema = z.object({
  user: UserSchema,
  organization: OrganizationSchema,
  tokens: AuthTokensSchema,
});
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;

export const LoginInputSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter")
  .regex(/[a-z]/, "Password must contain at least 1 lowercase letter")
  .regex(/\d/, "Password must contain at least 1 digit")
  .regex(
    /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/,
    "Password must contain at least 1 special character"
  );

export const RegisterInputSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email address"),
  password: strongPasswordSchema,
  phone: z.string().optional(),
  organization_name: z.string().min(2, "Organization name is required"),
  role: z.enum(["owner", "tenant"]).optional(),
});
export type RegisterInput = z.infer<typeof RegisterInputSchema>;

export const registerSchema = RegisterInputSchema.extend({
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((formData) => formData.password === formData.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const tenantSignupSchema = z
  .object({
    full_name: z.string().min(2, "Full name is required"),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().optional(),
    inviteCode: z.string().optional(),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((formData) => formData.password === formData.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// ── Properties & Units ──────────────────────────────────────────────────────

export const PropertySchema = z.object({
  id: z.string(),
  organization: z.string(),
  name: z.string(),
  address_line1: z.string(),
  address_line2: z.string().optional().default(""),
  city: z.string(),
  state: z.string(),
  postal_code: z.string(),
  country: z.string().default("India"),
  property_type: z.enum(["residential", "commercial", "mixed"]),
  total_units: z.number().default(0),
  unit_count: z.number().optional().default(0),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Property = z.infer<typeof PropertySchema>;

export const UnitSchema = z.object({
  id: z.string(),
  organization: z.string(),
  property: z.string(),
  unit_number: z.string(),
  floor: z.string().optional().default(""),
  bedrooms: z.number().default(1),
  bathrooms: z.number().default(1),
  area_sqft: DecimalValue.nullable().optional(),
  monthly_rent: DecimalValue,
  deposit_amount: DecimalValue.default("0.00"),
  status: z.enum(["vacant", "occupied", "maintenance"]),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Unit = z.infer<typeof UnitSchema>;

// ── Tenants & Leases ────────────────────────────────────────────────────────

export const TenantSchema = z.object({
  id: z.string(),
  organization: z.string(),
  user: z.string().nullable().optional(),
  full_name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  emergency_contact: z.string().optional().default(""),
  id_document_url: z.string().optional().default(""),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Tenant = z.infer<typeof TenantSchema>;

export const LeaseSchema = z.object({
  id: z.string(),
  organization: z.string(),
  unit: z.string(),
  unit_number: z.string().optional(),
  tenant: z.string(),
  tenant_name: z.string().optional(),
  start_date: z.string(),
  end_date: z.string(),
  monthly_rent: DecimalValue,
  deposit_amount: DecimalValue.default("0.00"),
  rent_due_day: z.number().min(1).max(28),
  status: z.enum(["draft", "active", "expired", "terminated"]),
  agreement_url: z.string().optional().default(""),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Lease = z.infer<typeof LeaseSchema>;

// ── Maintenance ─────────────────────────────────────────────────────────────

export const MaintenanceCategorySchema = z.enum([
  "plumbing",
  "electrical",
  "appliance",
  "structural",
  "pest_control",
  "other",
]);
export type MaintenanceCategory = z.infer<typeof MaintenanceCategorySchema>;

export const MaintenancePrioritySchema = z.enum(["low", "medium", "high", "urgent"]);
export type MaintenancePriority = z.infer<typeof MaintenancePrioritySchema>;

export const MaintenanceStatusSchema = z.enum([
  "open",
  "in_progress",
  "on_hold",
  "resolved",
  "closed",
]);
export type MaintenanceStatus = z.infer<typeof MaintenanceStatusSchema>;

export const MaintenanceRequestSchema = z.object({
  id: z.string(),
  organization: z.string(),
  unit: z.string(),
  unit_number: z.string().optional(),
  tenant: z.string().nullable().optional(),
  tenant_name: z.string().nullable().optional(),
  assigned_to: z.string().nullable().optional(),
  vendor: z.string().nullable().optional(),
  vendor_name: z.string().nullable().optional(),
  title: z.string(),
  description: z.string(),
  category: MaintenanceCategorySchema,
  priority: MaintenancePrioritySchema,
  status: MaintenanceStatusSchema,
  image_url: z.string().optional().default(""),
  estimated_cost: DecimalValue.nullable().optional(),
  actual_cost: DecimalValue.nullable().optional(),
  resolved_at: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type MaintenanceRequest = z.infer<typeof MaintenanceRequestSchema>;

export const MaintenanceTriageResultSchema = z.object({
  category: MaintenanceCategorySchema,
  priority: MaintenancePrioritySchema,
  reasoning: z.string().default(""),
});
export type MaintenanceTriageResult = z.infer<typeof MaintenanceTriageResultSchema>;

// ── Billing ─────────────────────────────────────────────────────────────────

export const InvoiceSchema = z.object({
  id: z.string(),
  organization: z.string(),
  lease: z.string(),
  unit_number: z.string().optional(),
  tenant: z.string(),
  tenant_name: z.string().optional(),
  invoice_number: z.string(),
  billing_period_start: z.string(),
  billing_period_end: z.string(),
  due_date: z.string(),
  amount_due: DecimalValue,
  amount_paid: DecimalValue.default("0.00"),
  status: z.enum(["draft", "unpaid", "partial", "paid", "overdue", "void"]),
  razorpay_order_id: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  paid_at: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Invoice = z.infer<typeof InvoiceSchema>;

export const CreateOrderResponseSchema = z.object({
  order_id: z.string(),
  amount: z.number(),
  currency: z.string(),
  key_id: z.string(),
  invoice_id: z.string(),
  invoice_number: z.string(),
});
export type CreateOrderResponse = z.infer<typeof CreateOrderResponseSchema>;

export const PaymentSchema = z.object({
  id: z.string(),
  organization: z.string(),
  invoice: z.string(),
  amount: DecimalValue,
  method: z.enum(["razorpay", "cash", "bank_transfer", "upi", "other"]),
  status: z.enum(["pending", "captured", "failed", "refunded"]),
  razorpay_order_id: z.string().optional().default(""),
  razorpay_payment_id: z.string().nullable().optional(),
  failure_reason: z.string().optional().default(""),
  paid_at: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Payment = z.infer<typeof PaymentSchema>;

// ── Dashboard & Uploads ─────────────────────────────────────────────────────

export const DashboardSummarySchema = z.object({
  properties: z.number(),
  units: z.object({
    total: z.number(),
    occupied: z.number(),
    vacant: z.number(),
    maintenance: z.number(),
    occupancy_rate: z.number(),
  }),
  tenants: z.number(),
  leases: z.object({
    active: z.number(),
  }),
  maintenance: z.object({
    open: z.number(),
    in_progress: z.number(),
    urgent: z.number(),
  }),
  billing: z.object({
    total_invoiced: DecimalValue,
    total_collected: DecimalValue,
    total_pending: DecimalValue,
    unpaid_invoices_count: z.number(),
    overdue_invoices_count: z.number(),
  }),
});
export type DashboardSummary = z.infer<typeof DashboardSummarySchema>;

export const UploadResultSchema = z.object({
  url: z.string(),
  public_id: z.string(),
  resource_type: z.string().nullable().optional(),
  format: z.string().nullable().optional(),
  bytes: z.number().nullable().optional(),
});
export type UploadResult = z.infer<typeof UploadResultSchema>;

// ── Team & Invites ──────────────────────────────────────────────────────────

export const OrgMemberDetailSchema = z.object({
  id: z.string(),
  user: z.string(),
  user_email: z.string().email(),
  user_full_name: z.string(),
  user_phone: z.string().optional().default(""),
  role: z.enum(["owner", "admin", "staff", "tenant"]),
  is_active: z.boolean(),
  joined_at: z.string(),
});
export type OrgMemberDetail = z.infer<typeof OrgMemberDetailSchema>;

export const StaffInviteSchema = z.object({
  id: z.string(),
  organization: z.string(),
  organization_name: z.string().optional(),
  email: z.string().email(),
  role: z.enum(["owner", "admin", "staff", "tenant"]),
  token: z.string(),
  invited_by: z.string().nullable().optional(),
  invited_by_name: z.string().nullable().optional(),
  status: z.enum(["pending", "accepted", "expired", "revoked"]),
  expires_at: z.string(),
  is_expired: z.boolean().optional(),
  created_at: z.string(),
});
export type StaffInvite = z.infer<typeof StaffInviteSchema>;

// ── Vendors & Magic Link ────────────────────────────────────────────────────

export const VendorSchema = z.object({
  id: z.string(),
  organization: z.string(),
  name: z.string(),
  company: z.string().optional().default(""),
  specialty: MaintenanceCategorySchema,
  email: z.string().email(),
  phone: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  is_active: z.boolean(),
  open_tickets_count: z.number().optional().default(0),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Vendor = z.infer<typeof VendorSchema>;

export const VendorPortalDataSchema = z.object({
  organization_name: z.string(),
  vendor_name: z.string(),
  vendor_specialty: z.string(),
  expires_at: z.string(),
  ticket: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    category: MaintenanceCategorySchema,
    priority: MaintenancePrioritySchema,
    status: MaintenanceStatusSchema,
    property_name: z.string(),
    unit_number: z.string(),
    image_url: z.string().optional().default(""),
    estimated_cost: DecimalValue.nullable().optional(),
    actual_cost: DecimalValue.nullable().optional(),
  }),
});
export type VendorPortalData = z.infer<typeof VendorPortalDataSchema>;

// ── Rent Credits ────────────────────────────────────────────────────────────

export const RentCreditSchema = z.object({
  id: z.string(),
  organization: z.string(),
  invoice: z.string(),
  invoice_number: z.string().optional(),
  tenant: z.string(),
  tenant_name: z.string().optional(),
  amount: DecimalValue,
  reason: z.string(),
  status: z.enum(["pending", "approved", "rejected"]),
  reviewed_by: z.string().nullable().optional(),
  reviewed_by_name: z.string().nullable().optional(),
  review_notes: z.string().optional().default(""),
  reviewed_at: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type RentCredit = z.infer<typeof RentCreditSchema>;
