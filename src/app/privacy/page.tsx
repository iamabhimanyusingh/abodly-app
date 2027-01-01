import type { Metadata } from "next";
import Link from "next/link";

import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Privacy Policy — Abodly",
  description: "How Abodly collects, uses, isolates, and protects your data.",
};

const PROVIDERS = [
  { name: "Neon", purpose: "Managed PostgreSQL database hosting for application records." },
  { name: "Upstash", purpose: "Redis caching and authentication rate-limiting." },
  { name: "Razorpay", purpose: "Online rent payment processing and webhook status updates." },
  { name: "Cloudinary", purpose: "Storage and delivery of uploaded documents and repair photos." },
  { name: "Brevo", purpose: "Transactional email delivery (invites, password resets, notices)." },
  { name: "Google Gemini", purpose: "AI-assisted maintenance ticket category and priority triage." },
] as const;

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <AbodlyLogoAdaptive href="/" className="h-7 w-auto" />
          <div className="flex items-center gap-3">
            <Link
              href="/terms"
              className="hidden text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
            >
              Terms of Service
            </Link>
            <ThemeToggle />
            <Button asChild variant="outline" size="sm">
              <Link href="/login">Back to Sign in</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <article className="space-y-8 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-10">
          <div className="space-y-3 border-b border-border pb-6">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
              Legal
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="text-sm text-muted-foreground">Last updated: January 2027</p>
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
              This policy describes standard product privacy practices. Please review and
              adapt it with qualified legal counsel before commercial launch.
            </p>
          </div>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              1. Information We Collect
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              When you use Abodly, we collect account details (full name, email address,
              phone number, hashed password), organization and membership records, property
              and unit metadata, tenant profiles, lease agreements, invoices and payment
              status records, maintenance requests, and any documents or photos you choose
              to upload.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              2. How We Use Information
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              We use collected information solely to operate and secure the platform:
              authenticating users, enforcing multi-tenant workspace roles, generating rent
              invoices and payment ledgers, coordinating maintenance and vendor workflows,
              delivering transactional emails, and preventing abuse via rate limiting.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold">
              3. Third-Party Service Providers
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Abodly relies on the following infrastructure and integration providers to
              deliver core functionality:
            </p>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {PROVIDERS.map((provider) => (
                <li
                  key={provider.name}
                  className="rounded-lg border border-border bg-muted/40 p-3 text-sm"
                >
                  <p className="font-semibold text-foreground">{provider.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{provider.purpose}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              4. Data Isolation &amp; Security
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Every business record is strictly scoped to its{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                organization_id
              </code>
              , and tenant accounts are additionally row-scoped to their own records.
              Traffic is encrypted in transit (HTTPS), passwords are stored using secure
              hashing, and authentication uses short-lived JWT access tokens with refresh
              token rotation and server-side blacklisting on logout.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              5. Data Retention &amp; Deletion
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              We retain account and organization records for as long as your workspace
              remains active or as needed for legal and financial record-keeping. You can
              permanently delete your account at any time from{" "}
              <strong className="text-foreground">Settings → Danger Zone</strong> after
              confirming your password. Organization Owners may also contact support to
              request full workspace or uploaded-file removal.
            </p>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
            <span>© 2027 Abodly</span>
            <Link href="/terms" className="font-medium text-primary hover:underline">
              Read Terms of Service →
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
