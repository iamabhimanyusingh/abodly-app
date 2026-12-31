import {
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  HardHat,
  ImagePlus,
  Link2,
  Play,
  Plus,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  User,
  UserCheck,
  Users,
  Video,
  Wrench,
  Zap,
} from "lucide-react";
import Link from "next/link";

import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { LandingMobileMenu } from "@/components/shared/landing-mobile-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-card text-foreground">
      {/* 1. Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
          <AbodlyLogoAdaptive href="/" className="h-8 w-auto shrink-0" />

          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </a>
            <a
              href="#use-cases"
              className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Use Cases
            </a>
            <a
              href="#faqs"
              className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              FAQs
            </a>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Get Started
            </Link>
          </div>

          <LandingMobileMenu />
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Split Hero Section */}
        <section className="bg-card pb-12 pt-12 lg:pb-12 lg:pt-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left Copy & CTA */}
              <div className="flex flex-col gap-4 lg:col-span-6">
                <span className="text-[13px] font-semibold text-primary">
                  Property, Tenant &amp; Maintenance Software
                </span>

                <h1 className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.64px] text-foreground md:text-[52px] md:leading-[60px] md:tracking-[-1.04px]">
                  The all-in-one platform that scales with your properties
                </h1>

                <p className="max-w-prose text-[18px] leading-[28px] text-muted-foreground">
                  Manage multi-staff teams, automate Razorpay rent with late fees and credits, and
                  resolve repairs faster with live mobile video tickets.
                </p>

                <div className="flex flex-col items-start gap-2 pt-1">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center rounded-lg bg-slate-dark px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary dark:bg-primary dark:hover:bg-primary-hover"
                  >
                    Get Started Free
                  </Link>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Zap className="h-3.5 w-3.5 text-primary" />
                    Create your free workspace in 60 seconds
                  </span>
                </div>
              </div>

              {/* Right Dashboard & Mobile Video Mockup */}
              <div className="lg:col-span-6">
                <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <div className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4">
                    <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-primary">
                          <Building2 className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-display text-base font-bold">Oakwood Portfolio</p>
                          <p className="text-xs font-semibold text-muted-foreground">
                            Owner · 4 Staff Members
                          </p>
                        </div>
                      </div>
                      <span className="whitespace-nowrap rounded-full bg-success-bg px-2.5 py-1 text-xs font-semibold text-[#14532D] dark:text-[#BBF7D0]">
                        Razorpay Active
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-lg border border-border bg-card p-3">
                        <p className="text-[11px] font-semibold text-muted-foreground">
                          Rent Collected
                        </p>
                        <p className="mt-0.5 font-display text-lg font-bold tabular-nums sm:text-xl">
                          ₹24.6L
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-success">
                          96.8% on time
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-card p-3">
                        <p className="text-[11px] font-semibold text-muted-foreground">
                          Active Units
                        </p>
                        <p className="mt-0.5 font-display text-lg font-bold tabular-nums sm:text-xl">
                          128
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-primary">4 vacant</p>
                      </div>
                      <div className="rounded-lg border border-border bg-card p-3">
                        <p className="text-[11px] font-semibold text-muted-foreground">
                          Video Tickets
                        </p>
                        <p className="mt-0.5 font-display text-lg font-bold tabular-nums sm:text-xl">
                          6 Open
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-on-accent-container">
                          2 vendor links
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Video Ticket Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-dark p-4 text-white">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-white">
                        <Video className="h-5 w-5" />
                      </span>
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-slate-300">
                          Mobile Camera Ticket · Unit 4B
                        </span>
                        <span className="font-display text-sm font-bold sm:text-base">
                          Kitchen P-trap leak (0:18s HD)
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-lg bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container">
                      Magic Link Sent
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Platform Capability Strip */}
        <section className="border-b border-border bg-card py-8">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 text-center lg:grid-cols-4">
            <div className="flex flex-col items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-container text-primary">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <p className="font-display text-base font-bold">Multi-Staff RBAC</p>
              <p className="text-xs font-medium text-muted-foreground">
                Owner, Admin, Manager &amp; Staff
              </p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-container text-on-accent-container">
                <Video className="h-5 w-5" />
              </span>
              <p className="font-display text-base font-bold">Live Mobile Camera</p>
              <p className="text-xs font-medium text-muted-foreground">
                Photo &amp; video inspections
              </p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-container text-primary">
                <Link2 className="h-5 w-5" />
              </span>
              <p className="font-display text-base font-bold">Vendor Magic Links</p>
              <p className="text-xs font-medium text-muted-foreground">
                Zero-login repair proof uploads
              </p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-success-bg text-[#14532D] dark:text-[#BBF7D0]">
                <CreditCard className="h-5 w-5" />
              </span>
              <p className="font-display text-base font-bold">Razorpay Rent Ledger</p>
              <p className="text-xs font-medium text-muted-foreground">
                Auto late fees &amp; rent credits
              </p>
            </div>
          </div>
        </section>

        {/* 3.5. How Abodly Works */}
        <section className="border-b border-border bg-background py-12">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
            <h2 className="text-center font-display text-[26px] font-bold md:text-[36px]">
              How Abodly works
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  step: "1",
                  title: "Add properties & invite staff",
                  desc: "Set up buildings, units, and role-based access for your team.",
                },
                {
                  step: "2",
                  title: "Collect rent automatically",
                  desc: "Tenants pay via Razorpay with automated late fees and rent credits.",
                },
                {
                  step: "3",
                  title: "Resolve repairs via video",
                  desc: "Capture mobile video tickets and dispatch vendors via magic links.",
                },
              ].map((item) => (
                <article
                  key={item.step}
                  className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-6"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary font-display text-sm font-bold tabular-nums text-primary-foreground">
                    {item.step}
                  </span>
                  <h3 className="font-display text-xl font-bold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Our Features */}
        <section id="features" className="scroll-mt-20">
          {/* Feature 1: Rent & Ledger */}
          <div className="bg-card py-20">
            <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6">
              <h2 className="text-center font-display text-[26px] font-bold md:text-[36px]">
                Our Features
              </h2>

              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="flex flex-col gap-4 lg:col-span-6">
                  <div className="inline-flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-container text-primary">
                      <CreditCard className="h-4 w-4" />
                    </span>
                    <span className="font-display text-base font-bold">Rent &amp; Ledger</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold">
                    Collect rent, late fees, and credits effortlessly
                  </h3>
                  <p className="max-w-prose text-[15px] leading-6 text-muted-foreground">
                    No more chasing screenshots in WhatsApp. Tenants pay rent via Razorpay UPI,
                    cards, or netbanking while your ledger updates automatically.
                  </p>
                  <ul className="flex flex-col gap-2 text-[15px]">
                    {[
                      "Automated grace periods and configurable late fee rules",
                      "Issue and track approved rent credits on tenant invoices",
                      "Real-time paid, pending, and overdue status per unit",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <span className="mt-1 self-start rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-muted-foreground">
                    Included on Web &amp; Mobile
                  </span>
                </div>

                <div className="lg:col-span-6">
                  <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold">Monthly Rent Ledger</span>
                      <span className="rounded-full bg-success-bg px-2.5 py-1 text-xs font-semibold text-[#14532D] dark:text-[#BBF7D0]">
                        Razorpay Synced
                      </span>
                    </div>
                    {[
                      {
                        unit: "Unit 2A · Ananya Rao",
                        sub: "Paid via Razorpay UPI",
                        amt: "₹28,000",
                        status: "Settled",
                        cls: "text-success",
                      },
                      {
                        unit: "Unit 4B · Kabir Mehta",
                        sub: "Includes ₹1,500 repair credit",
                        amt: "₹26,500",
                        status: "Credit Applied",
                        cls: "text-primary",
                      },
                      {
                        unit: "Unit 6C · Neha Kapoor",
                        sub: "Grace period ended · +₹500 late fee",
                        amt: "₹32,500",
                        status: "Auto-Fee Added",
                        cls: "text-warning",
                      },
                    ].map((row) => (
                      <div
                        key={row.unit}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">{row.unit}</p>
                          <p className="text-xs text-muted-foreground">{row.sub}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-sm font-semibold tabular-nums">{row.amt}</p>
                          <span className={`text-xs font-semibold ${row.cls}`}>{row.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feature 2: Mobile Video Tickets */}
          <div className="border-t border-border bg-background py-20">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:gap-12">
              <div className="order-2 lg:order-1 lg:col-span-6">
                <div className="rounded-2xl border border-border bg-accent-container p-6">
                  <div className="flex flex-col gap-4 rounded-xl bg-slate-dark p-4 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold">
                        <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                        REC · Live Mobile Capture
                      </span>
                      <span className="font-mono text-xs text-slate-300 tabular-nums">
                        00:18 · 1080p
                      </span>
                    </div>
                    <div className="flex items-center gap-4 rounded-lg border border-white/15 bg-white/10 p-4">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                        <Play className="h-5 w-5 fill-white" />
                      </span>
                      <div>
                        <p className="font-display text-base font-bold">Bathroom ceiling seepage</p>
                        <p className="text-xs text-slate-300">
                          Captured by Tenant · Move-In Inspection
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-primary-container px-2.5 py-1 text-on-primary-container">
                        AI Auto-Triage · Plumbing · High Priority
                      </span>
                      <span className="text-slate-200">Timestamp Verified</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 flex flex-col gap-4 lg:order-2 lg:col-span-6">
                <div className="inline-flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-container text-on-accent-container">
                    <Video className="h-4 w-4" />
                  </span>
                  <span className="font-display text-base font-bold">Mobile Video Tickets</span>
                </div>
                <h3 className="font-display text-2xl font-bold">
                  See every issue clearly with live camera video
                </h3>
                <p className="max-w-prose text-[15px] leading-6 text-muted-foreground">
                  Stop guessing from blurry text descriptions. Tenants and field staff record live
                  camera photos and video clips directly inside the Abodly mobile app.
                </p>
                <ul className="flex flex-col gap-2 text-[15px]">
                  {[
                    "Live camera photo and video capture for tickets and inspections",
                    "Move-in and move-out condition records with timestamps",
                    "AI auto-categorizes incoming tickets by trade, priority, and safety tip.",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-1 self-start rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
                  Included on Web &amp; Mobile
                </span>
              </div>
            </div>
          </div>

          {/* Feature 3: Team & RBAC */}
          <div className="border-t border-border bg-card py-20">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col gap-4 lg:col-span-6">
                <div className="inline-flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-container text-primary">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <span className="font-display text-base font-bold">Team &amp; RBAC</span>
                </div>
                <h3 className="font-display text-2xl font-bold">
                  Scale across teams with building-scoped roles
                </h3>
                <p className="max-w-prose text-[15px] leading-6 text-muted-foreground">
                  Keep every organization isolated and every staff member focused. Assign Owners,
                  Admins, Property Managers, and Maintenance Staff to the exact buildings they
                  manage.
                </p>
                <ul className="flex flex-col gap-2 text-[15px]">
                  {[
                    "Strict multi-tenant workspace isolation for each portfolio",
                    "Granular permissions for rent, leases, and ticket dispatch",
                    "Dedicated tenant view for payments and repair tracking",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-1 self-start rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-muted-foreground">
                  Included on Web &amp; Mobile
                </span>
              </div>

              <div className="lg:col-span-6">
                <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-background p-6">
                  <div className="flex items-center justify-between pb-1">
                    <span className="font-display text-base font-bold">Workspace Role Matrix</span>
                    <span className="text-xs font-semibold text-primary">4 Active Roles</span>
                  </div>
                  {[
                    {
                      role: "Owner & Admin",
                      desc: "Full portfolio, Razorpay payouts, billing",
                      badge: "All Buildings",
                      cls: "bg-primary-container text-on-primary-container",
                    },
                    {
                      role: "Property Manager",
                      desc: "Leases, rent credits, vendor dispatch",
                      badge: "3 Buildings",
                      cls: "bg-secondary text-secondary-foreground",
                    },
                    {
                      role: "Maintenance Staff",
                      desc: "Assigned tickets, live camera inspections",
                      badge: "Tickets Only",
                      cls: "bg-accent-container text-on-accent-container",
                    },
                  ].map((item) => (
                    <div
                      key={item.role}
                      className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold">{item.role}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.cls}`}
                      >
                        {item.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Feature 4: Vendor Portal */}
          <div className="border-t border-border bg-background py-20">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:gap-12">
              <div className="order-2 lg:order-1 lg:col-span-6">
                <div className="rounded-2xl border border-border bg-primary-container p-6">
                  <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                          <Link2 className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-display text-base font-bold">Kaveri Plumbing</p>
                          <p className="text-xs text-muted-foreground">
                            One-tap vendor magic link
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-success-bg px-2.5 py-1 text-xs font-semibold text-[#14532D] dark:text-[#BBF7D0]">
                        No Login Needed
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-border bg-background p-3">
                      <span className="truncate font-mono text-xs text-muted-foreground">
                        abodly.app/vendor-portal/tk-4092-x9a
                      </span>
                      <span className="whitespace-nowrap text-xs font-semibold text-primary">
                        Active Link
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 rounded-lg border border-border bg-background p-3 text-xs font-semibold">
                        <Play className="h-4 w-4 text-primary" />
                        Watch Tenant Video
                      </div>
                      <div className="flex items-center gap-2 rounded-lg border border-border bg-background p-3 text-xs font-semibold">
                        <ImagePlus className="h-4 w-4 text-success" />
                        Upload Repair Proof
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 flex flex-col gap-4 lg:order-2 lg:col-span-6">
                <div className="inline-flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-container text-primary">
                    <Wrench className="h-4 w-4" />
                  </span>
                  <span className="font-display text-base font-bold">Vendor Portal</span>
                </div>
                <h3 className="font-display text-2xl font-bold">
                  Dispatch external vendors with zero app friction
                </h3>
                <p className="max-w-prose text-[15px] leading-6 text-muted-foreground">
                  Plumbers and electricians never need to create an account. Share a secure one-tap
                  magic link so they can inspect the tenant&apos;s video and upload completion proof.
                </p>
                <ul className="flex flex-col gap-2 text-[15px]">
                  {[
                    "Works in any mobile browser—no password or app install",
                    "Vendors see unit details, access notes, and tenant video clips",
                    "Before-and-after repair proof syncs back to the ticket",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-1 self-start rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
                  Included on Web &amp; Mobile
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Connected Workflow Banner */}
        <section className="border-t border-border bg-card py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-background px-8 py-12 text-center">
              <div className="max-w-2xl space-y-2">
                <h2 className="font-display text-[26px] font-bold md:text-[36px]">
                  Connected across web, mobile, and payments
                </h2>
                <p className="text-[15px] text-muted-foreground">
                  Replace scattered WhatsApp groups, manual reminders, and spreadsheets with one
                  unified property operations stack.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {[
                  "Razorpay UPI & Cards",
                  "iOS & Android Camera",
                  "Magic-Link Vendor Portal",
                  "Multi-Staff RBAC",
                  "Automated Late Fees",
                  "Move-In Inspections",
                ].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-lg border border-border bg-card px-4 py-2 text-[13px] font-medium"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. 4 Pastel-Tinted Platform Cards */}
        <section className="bg-card pb-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
            <h2 className="mx-auto max-w-2xl text-center font-display text-[26px] font-bold md:text-[36px]">
              Plus, everything else you&apos;d expect on our platform
            </h2>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Native Mobile Apps",
                  desc: "Dedicated mobile experience for landlords, field staff, and tenants with live camera capture.",
                  bg: "bg-primary-container",
                  iconBg: "bg-slate-dark text-white",
                  icon: Smartphone,
                },
                {
                  title: "Digital Inspections",
                  desc: "Capture room-by-room move-in and move-out photos and videos with clear unit history.",
                  bg: "bg-secondary",
                  iconBg: "bg-primary text-white",
                  icon: ClipboardCheck,
                },
                {
                  title: "Rent Credits & Rules",
                  desc: "Configure grace periods, automatic late fees, and approved rent credits without manual math.",
                  bg: "bg-accent-container",
                  iconBg: "bg-slate-dark text-white",
                  icon: ReceiptText,
                },
                {
                  title: "Team Management",
                  desc: "Invite managers and maintenance staff with building-scoped permissions and clear audit trails.",
                  bg: "bg-success-bg",
                  iconBg: "bg-slate-dark text-white",
                  icon: Users,
                },
              ].map(({ title, desc, bg, iconBg, icon: Icon }) => (
                <article
                  key={title}
                  className={`flex flex-col gap-4 rounded-2xl border border-border p-6 ${bg}`}
                >
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-xl font-bold">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. 4 Role Cards */}
        <section id="use-cases" className="scroll-mt-20 border-y border-border bg-background py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
            <div>
              <h2 className="font-display text-[26px] font-bold md:text-[36px]">
                A solution that scales with your needs
              </h2>
              <p className="mt-1 text-[15px] text-muted-foreground">
                Tailored workflows for every person involved in your rental properties.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Landlords",
                  desc: "Automate Razorpay rent collection, late fees, and maintenance tracking from one place.",
                  icon: UserCheck,
                  iconCls: "bg-primary-container text-primary",
                },
                {
                  title: "Property Teams",
                  desc: "Coordinate Admins, Property Managers, and Maintenance Staff with building-level RBAC.",
                  icon: Building2,
                  iconCls: "bg-primary-container text-primary",
                },
                {
                  title: "Tenants",
                  desc: "Pay rent online in seconds and record live camera video tickets from your phone.",
                  icon: User,
                  iconCls: "bg-accent-container text-on-accent-container",
                },
                {
                  title: "Repair Vendors",
                  desc: "Open secure magic links to view tenant video clips and upload repair proof—no login required.",
                  icon: HardHat,
                  iconCls: "bg-success-bg text-[#14532D] dark:text-[#BBF7D0]",
                },
              ].map(({ title, desc, icon: Icon, iconCls }) => (
                <article
                  key={title}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6"
                >
                  <div className="flex flex-col gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${iconCls}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-xl font-bold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{desc}</p>
                  </div>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                  >
                    <span>Choose</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 8. FAQs Accordion */}
        <section id="faqs" className="scroll-mt-20 bg-card py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-[26px] font-bold md:text-[36px]">
                Property Management Software FAQs
              </h2>
              <p className="mt-2 text-[15px] text-muted-foreground">
                Everything you need to know about getting started with Abodly.
              </p>
            </div>

            <div className="divide-y divide-border border-y border-border lg:col-span-8">
              {[
                {
                  q: "How does multi-staff RBAC work for property teams?",
                  a: "Each organization has isolated data and can invite Owners, Admins, Property Managers, and Maintenance Staff with permissions scoped to specific buildings and workflows.",
                  open: true,
                },
                {
                  q: "Do plumbers or electricians need an account to view video tickets?",
                  a: "No. You can generate a secure one-tap magic link for any external vendor so they can watch the tenant's video clip and upload repair proof straight from their phone browser.",
                },
                {
                  q: "How does Abodly handle Razorpay rent, late fees, and credits?",
                  a: "Tenants pay rent via Razorpay UPI, cards, or netbanking. Abodly automatically applies your grace periods, late fee rules, and approved rent credits to keep the ledger accurate.",
                },
                {
                  q: "What can tenants and staff capture in the mobile app?",
                  a: "The native mobile app supports live camera photo and video capture for move-in/move-out inspections and maintenance tickets, syncing immediately to the web dashboard.",
                },
              ].map((faq) => (
                <details key={faq.q} className="group py-4" open={faq.open}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold">
                    <span>{faq.q}</span>
                    <Plus className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 text-[15px] text-muted-foreground">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Dark Navy Bottom CTA Banner */}
        <section className="bg-card pb-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col items-center gap-6 rounded-2xl bg-slate-dark px-8 py-12 text-center text-white">
              <h2 className="max-w-2xl font-display text-[26px] font-bold md:text-[36px]">
                Manage properties, rent, and video repairs at scale.{" "}
                <span className="text-blue-300">Effortlessly.</span>
              </h2>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Multi-Column Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
            <div className="flex flex-col gap-2 lg:col-span-5">
              <AbodlyLogoAdaptive href="/" className="h-8 w-auto self-start" />
              <p className="max-w-xs text-sm text-muted-foreground">
                Multi-tenant property, tenant, and video maintenance management for modern landlords
                and teams.
              </p>
            </div>

            <div className="flex flex-col gap-2 lg:col-span-3">
              <h3 className="text-sm font-semibold">Features</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground">Razorpay Rent &amp; Ledger</a></li>
                <li><a href="#features" className="hover:text-foreground">Mobile Video Tickets</a></li>
                <li><a href="#features" className="hover:text-foreground">Multi-Staff RBAC</a></li>
                <li><a href="#features" className="hover:text-foreground">Magic-Link Vendor Portal</a></li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 lg:col-span-2">
              <h3 className="text-sm font-semibold">Use Cases</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li><a href="#use-cases" className="hover:text-foreground">Landlords</a></li>
                <li><a href="#use-cases" className="hover:text-foreground">Property Teams</a></li>
                <li><a href="#use-cases" className="hover:text-foreground">Tenants</a></li>
                <li><a href="#use-cases" className="hover:text-foreground">Repair Vendors</a></li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 lg:col-span-2">
              <h3 className="text-sm font-semibold">Support</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li><a href="#faqs" className="hover:text-foreground">FAQs</a></li>
                <li><a href="mailto:support@abodly.com" className="hover:text-foreground">support@abodly.com</a></li>
                <li><Link href="/login" className="hover:text-foreground">Log In</Link></li>
                <li><Link href="/register" className="hover:text-foreground">Get Started</Link></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <p>© 2027 Abodly. All rights reserved.</p>
            <p>Web Dashboard &amp; Native Mobile App</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
