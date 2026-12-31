import {
  DashboardSummarySchema,
  InvoiceSchema,
  LoginInputSchema,
  MaintenanceRequestSchema,
  PropertySchema,
  RentCreditSchema,
  VendorSchema,
} from "@/lib/schemas";

describe("Zod schemas", () => {
  it("validates LoginInputSchema", () => {
    expect(
      LoginInputSchema.safeParse({ email: "a@b.com", password: "secret" }).success
    ).toBe(true);
    expect(
      LoginInputSchema.safeParse({ email: "not-an-email", password: "" }).success
    ).toBe(false);
  });

  it("validates PropertySchema", () => {
    const res = PropertySchema.safeParse({
      id: "prop-1",
      organization: "org-1",
      name: "Oakwood Heights",
      address_line1: "123 Main St",
      city: "Bengaluru",
      state: "Karnataka",
      postal_code: "560001",
      property_type: "residential",
      total_units: 12,
      created_at: "2027-01-01T00:00:00Z",
      updated_at: "2027-01-01T00:00:00Z",
    });
    expect(res.success).toBe(true);
  });

  it("validates MaintenanceRequestSchema with vendor fields", () => {
    const res = MaintenanceRequestSchema.safeParse({
      id: "m-1",
      organization: "org-1",
      unit: "u-1",
      vendor: "v-1",
      vendor_name: "Kaveri Plumbing",
      title: "Sink leak",
      description: "Leaking pipe",
      category: "plumbing",
      priority: "high",
      status: "open",
      created_at: "2027-01-01T00:00:00Z",
      updated_at: "2027-01-01T00:00:00Z",
    });
    expect(res.success).toBe(true);
  });

  it("validates InvoiceSchema and RentCreditSchema", () => {
    expect(
      InvoiceSchema.safeParse({
        id: "inv-1",
        organization: "org-1",
        lease: "l-1",
        tenant: "t-1",
        invoice_number: "INV-001",
        billing_period_start: "2027-01-01",
        billing_period_end: "2027-01-31",
        due_date: "2027-01-05",
        amount_due: "25000.00",
        status: "unpaid",
        created_at: "2027-01-01T00:00:00Z",
        updated_at: "2027-01-01T00:00:00Z",
      }).success
    ).toBe(true);

    expect(
      RentCreditSchema.safeParse({
        id: "rc-1",
        organization: "org-1",
        invoice: "inv-1",
        tenant: "t-1",
        amount: "1500.00",
        reason: "Repair receipt",
        status: "pending",
        created_at: "2027-01-01T00:00:00Z",
        updated_at: "2027-01-01T00:00:00Z",
      }).success
    ).toBe(true);
  });

  it("validates VendorSchema and DashboardSummarySchema", () => {
    expect(
      VendorSchema.safeParse({
        id: "v-1",
        organization: "org-1",
        name: "Kaveri Plumbing",
        specialty: "plumbing",
        email: "kaveri@example.com",
        is_active: true,
        created_at: "2027-01-01T00:00:00Z",
        updated_at: "2027-01-01T00:00:00Z",
      }).success
    ).toBe(true);

    expect(
      DashboardSummarySchema.safeParse({
        properties: 2,
        units: { total: 10, occupied: 8, vacant: 2, maintenance: 0, occupancy_rate: 80 },
        tenants: 8,
        leases: { active: 8 },
        maintenance: { open: 1, in_progress: 0, urgent: 0 },
        billing: {
          total_invoiced: "200000.00",
          total_collected: "150000.00",
          total_pending: "50000.00",
          unpaid_invoices_count: 2,
          overdue_invoices_count: 1,
        },
      }).success
    ).toBe(true);
  });
});
