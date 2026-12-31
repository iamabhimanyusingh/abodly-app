import { type MaintenanceCategory, type MaintenancePriority } from "@/lib/schemas";

export const MAINTENANCE_CATEGORIES: readonly MaintenanceCategory[] = [
  "plumbing",
  "electrical",
  "appliance",
  "structural",
  "pest_control",
  "other",
];

export const MAINTENANCE_PRIORITIES: readonly MaintenancePriority[] = [
  "low",
  "medium",
  "high",
  "urgent",
];

export const MAINTENANCE_LABELS = {
  PAGE_TITLE: "Maintenance",
  PAGE_DESCRIPTION:
    "Track repair requests, attach media, triage with Gemini AI, and dispatch vendors via magic links.",
  LOADING: "Loading maintenance requests...",
  NEW_REQUEST: "New request",
  SUBMIT_REQUEST: "Submit request",
  ASSIGN_VENDOR: "Assign Vendor",
  RUN_AI_TRIAGE: "Run AI Triage",
  APPLY_SUGGESTION: "Apply suggestion",
  TRIAGE_MISSING_FIELDS:
    "Enter both a title and description before running AI triage.",
  EMPTY_TITLE: "No maintenance requests",
  EMPTY_DESCRIPTION:
    "Submit a repair ticket and optionally run AI triage to classify it.",
  VENDOR_ASSIGNED: "Vendor assigned! Share this magic link:",
} as const;

export const INITIAL_MAINTENANCE_FORM = {
  unit: "",
  tenant: "",
  title: "",
  description: "",
  category: "other" as MaintenanceCategory,
  priority: "medium" as MaintenancePriority,
  image_url: "",
};

export const INITIAL_VENDOR_FORM = {
  name: "",
  company: "",
  specialty: "plumbing" as MaintenanceCategory,
  email: "",
  phone: "",
};
