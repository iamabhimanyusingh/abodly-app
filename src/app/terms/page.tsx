import type { Metadata } from "next";
import Link from "next/link";

import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Terms of Service — Abodly",
  description: "Terms of Service governing access to and use of the Abodly platform.",
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <AbodlyLogoAdaptive href="/" className="h-7 w-auto" />
          <div className="flex items-center gap-3">
            <Link
              href="/privacy"
              className="hidden text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
            >
              Privacy Policy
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
              Terms of Service
            </h1>
            <p className="text-sm text-muted-foreground">Last updated: January 2027</p>
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
              These are standard product terms provided for operational use. Please review
              and adapt them with qualified legal counsel before commercial launch.
            </p>
          </div>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              1. Acceptance of Terms &amp; Account Eligibility
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              By creating an account or accessing Abodly, you agree to be bound by these
              Terms of Service and our{" "}
              <Link href="/privacy" className="font-medium text-primary hover:underline">
                Privacy Policy
              </Link>
              . You must be at least 18 years old and authorized to act on behalf of the
              property organization or tenancy associated with your account.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              2. Multi-Tenant Workspaces &amp; Roles
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Abodly operates isolated workspaces per organization. Organization{" "}
              <strong className="text-foreground">Owners</strong> and{" "}
              <strong className="text-foreground">Admins</strong> control workspace settings,
              billing records, and member invitations.{" "}
              <strong className="text-foreground">Staff</strong> receive scoped operational
              access, while <strong className="text-foreground">Tenants</strong> can only
              access their own leases, invoices, maintenance requests, and rent credits.
              Organization Owners are responsible for assigning appropriate roles and
              safeguarding invite codes and vendor magic links.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              3. Acceptable Use &amp; Account Security
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              You agree to maintain a strong, confidential password meeting Abodly&apos;s
              complexity requirements and to notify us promptly of any unauthorized account
              use. You must not attempt to bypass authentication, probe or access another
              organization&apos;s data, abuse API rate limits, or use Abodly for unlawful
              purposes.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              4. Rent Payments &amp; Billing
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Online rent payments are processed through{" "}
              <strong className="text-foreground">Razorpay</strong>. Abodly facilitates
              invoicing, order creation, webhook reconciliation, and ledger tracking only;
              Abodly does not collect or store card numbers, UPI PINs, or bank credentials.
              Disputes, chargebacks, or refunds are governed by Razorpay&apos;s terms and
              the agreement between landlord and tenant.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              5. AI-Assisted Maintenance Triage
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Abodly uses <strong className="text-foreground">Google Gemini</strong> to
              generate suggested maintenance categories, priorities, and brief reasoning.
              These suggestions are strictly advisory and require human review before a
              ticket is created, escalated, or dispatched to a vendor. Abodly is not liable
              for property damage or delays resulting from unverified AI output.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              6. Document &amp; Photo Uploads
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Uploaded lease PDFs, tenant ID documents, and maintenance photos are stored
              via <strong className="text-foreground">Cloudinary</strong> under your
              organization&apos;s namespace. You represent that you have the legal right and
              consent to upload and store all submitted files and that they do not contain
              malware or illegal content.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold">
              7. Termination, Availability &amp; Limitation of Liability
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              You may delete your account at any time from Settings after password
              verification. We strive for high availability but provide the service on an
              &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of
              uninterrupted operation. To the fullest extent permitted by law, Abodly is not
              liable for indirect, incidental, or consequential damages arising from use of
              the platform.
            </p>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
            <span>© 2027 Abodly</span>
            <Link href="/privacy" className="font-medium text-primary hover:underline">
              Read Privacy Policy →
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
