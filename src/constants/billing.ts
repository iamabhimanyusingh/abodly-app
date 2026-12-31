export const RAZORPAY_CHECKOUT_SCRIPT_URL =
  "https://checkout.razorpay.com/v1/checkout.js";
export const RAZORPAY_THEME_COLOR = "#1D4ED8";

export const BILLING_LABELS = {
  PAGE_TITLE: "Rent & Ledger",
  PAGE_DESCRIPTION:
    "Manage rent invoices, Razorpay orders, payment reconciliation, and rent credits.",
  LOADING: "Loading invoices, payments, and credits...",
  CREATE_INVOICE: "Create invoice",
  PAY_VIA_RAZORPAY: "Pay via Razorpay",
  COLLECTED: "Collected",
  PENDING_OVERDUE: "Pending & Overdue",
  CAPTURED_PAYMENTS: "Captured Payments",
  APPROVED_CREDITS: "Approved Rent Credits",
  EMPTY_INVOICES_TITLE: "No invoices yet",
  EMPTY_INVOICES_DESC: "Generate rent invoices for your active leases.",
  EMPTY_PAYMENTS_TITLE: "No payments recorded",
  EMPTY_PAYMENTS_DESC: "Captured Razorpay and manual payments will appear here.",
  EMPTY_CREDITS_TITLE: "No rent credit requests",
  EMPTY_CREDITS_DESC:
    "Tenants can request repair-related rent credits from the Tenant Portal.",
  RAZORPAY_DIALOG_TITLE: "Razorpay Order Created",
  RAZORPAY_DIALOG_DESC: "Use these details to complete checkout with Razorpay.",
} as const;

export const INITIAL_INVOICE_FORM = {
  lease: "",
  tenant: "",
  invoice_number: "",
  billing_period_start: "",
  billing_period_end: "",
  due_date: "",
  amount_due: "",
  notes: "",
};
