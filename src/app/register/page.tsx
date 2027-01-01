"use client";

import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  ReceiptText,
  User,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { AbodlyLogo, AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { PasswordChecklist } from "@/components/shared/password-checklist";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, setActiveOrgId, setTokens } from "@/lib/api";
import { type RegisterResponse, strongPasswordSchema } from "@/lib/schemas";
import { cn, extractErrorMessage } from "@/lib/utils";

type AccountRole = "owner" | "tenant";

export default function RegisterPage() {
  const { register, refreshUser } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<AccountRole>("owner");
  const [organizationName, setOrganizationName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwner = role === "owner";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!terms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    if (isOwner && !organizationName.trim()) {
      setError("Organization / Portfolio Name is required.");
      return;
    }

    const passwordCheck = strongPasswordSchema.safeParse(password);
    if (!passwordCheck.success) {
      setError(passwordCheck.error.issues[0]?.message ?? "Please choose a stronger password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      if (!isOwner && inviteCode.trim()) {
        const data = await api.post<RegisterResponse>(
          "/auth/invites/accept/",
          {
            token: inviteCode.trim(),
            full_name: fullName,
            phone,
            password,
          },
          { skipAuth: true, skipOrg: true }
        );
        setTokens(data.tokens.access, data.tokens.refresh);
        setActiveOrgId(data.organization.id);
        await refreshUser();
        router.replace("/tenant-portal");
      } else {
        await register({
          full_name: fullName,
          email,
          phone,
          organization_name: isOwner
            ? organizationName.trim()
            : `${fullName.trim()}'s Home`,
          password,
          role,
        });
        router.replace(isOwner ? "/dashboard" : "/tenant-portal");
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* Left Column (45% on desktop): Brand Panel */}
      <aside className="hidden border-r border-white/10 bg-slate-dark bg-arch-grid p-10 text-white lg:flex lg:w-[45%] lg:flex-col lg:justify-between xl:p-12">
        <div>
          <AbodlyLogo variant="dark" href="/" className="h-8 w-auto" />
        </div>

        {isOwner ? (
          <div className="my-auto flex max-w-md flex-col gap-8 py-8">
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-balance">
              Create your free Abodly workspace.
            </h1>

            <ol className="flex flex-col gap-4">
              <li className="flex items-start gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold tabular-nums text-white">
                  1
                </span>
                <span className="pt-1 text-[15px] text-slate-300">
                  Set up your organization or property portfolio
                </span>
              </li>
              <li className="flex items-start gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-800 font-display text-sm font-bold tabular-nums text-white">
                  2
                </span>
                <span className="pt-1 text-[15px] text-slate-300">
                  Add properties, units, or invite team members
                </span>
              </li>
              <li className="flex items-start gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-800 font-display text-sm font-bold tabular-nums text-white">
                  3
                </span>
                <span className="pt-1 text-[15px] text-slate-300">
                  Track rent via Razorpay and video maintenance tickets
                </span>
              </li>
            </ol>
          </div>
        ) : (
          <div className="my-auto flex max-w-md flex-col gap-8 py-8">
            <div className="flex flex-col gap-2">
              <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-balance">
                Your home, simplified.
              </h1>
              <p className="text-[15px] text-slate-300">
                Everything for your apartment lease in one calm portal.
              </p>
            </div>

            <ul className="flex flex-col gap-4">
              <li className="flex items-start gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/20 text-blue-400">
                  <ReceiptText className="h-4 w-4" />
                </span>
                <span className="pt-1 text-[15px] text-slate-300">
                  Pay rent &amp; download receipts
                </span>
              </li>
              <li className="flex items-start gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/20 text-blue-400">
                  <Video className="h-4 w-4" />
                </span>
                <span className="pt-1 text-[15px] text-slate-300">
                  Raise maintenance requests in seconds
                </span>
              </li>
              <li className="flex items-start gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/20 text-blue-400">
                  <FileText className="h-4 w-4" />
                </span>
                <span className="pt-1 text-[15px] text-slate-300">
                  Track lease documents in one place
                </span>
              </li>
            </ul>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-700 bg-slate-900 p-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div className="flex flex-col">
                  <span className="text-[13px] font-semibold text-white">Rent Paid ✓</span>
                  <span className="font-mono text-xs text-slate-400">
                    Unit 4B · Oakwood Residences
                  </span>
                </div>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-emerald-400">
                ₹24,500
              </span>
            </div>
          </div>
        )}

        <div className="border-t border-slate-800 pt-4">
          <p className="text-xs text-slate-400">© 2027 Abodly · Web &amp; Native Mobile</p>
        </div>
      </aside>

      {/* Right Column (55% on desktop): Auth Surface */}
      <main className="flex flex-1 flex-col justify-between bg-background p-6 sm:p-8 lg:w-[55%] lg:p-12">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <AbodlyLogoAdaptive href="/" className="h-8 w-auto" />
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        {/* Form Container */}
        <div className="mx-auto my-auto w-full max-w-md py-6">
          <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-3xl font-bold tracking-tight">
                {isOwner ? "Get started free" : "Create your tenant account"}
              </h2>
              <p className="text-[15px] text-muted-foreground">
                {isOwner
                  ? "Choose how you'll use Abodly."
                  : "Invited by your landlord? Complete your profile to access your unit."}
              </p>
            </div>

            {/* 2-Option Role Selector */}
            <div
              role="radiogroup"
              aria-label="Account role"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isOwner}
                onClick={() => {
                  setRole("owner");
                  setError(null);
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl p-3 text-left transition-colors",
                  isOwner
                    ? "border-2 border-primary bg-primary-container"
                    : "border border-border bg-card hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    isOwner
                      ? "bg-primary text-white"
                      : "border border-border bg-muted text-muted-foreground"
                  )}
                >
                  <Building2 className="h-4 w-4" />
                </span>
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      isOwner ? "text-on-primary-container" : "text-foreground"
                    )}
                  >
                    Manage Properties
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Owner / Property Team
                  </span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={!isOwner}
                onClick={() => {
                  setRole("tenant");
                  setError(null);
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl p-3 text-left transition-colors",
                  !isOwner
                    ? "border-2 border-primary bg-primary-container"
                    : "border border-border bg-card hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    !isOwner
                      ? "bg-primary text-white"
                      : "border border-border bg-muted text-muted-foreground"
                  )}
                >
                  <User className="h-4 w-4" />
                </span>
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      !isOwner ? "text-on-primary-container" : "text-foreground"
                    )}
                  >
                    I&apos;m a Tenant
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Pay rent &amp; raise tickets
                  </span>
                </span>
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-error/30 bg-error-bg px-4 py-3 text-sm text-error dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {isOwner && (
                <div className="space-y-1">
                  <Label htmlFor="org-name">Organization / Portfolio Name</Label>
                  <Input
                    id="org-name"
                    placeholder="Enter organization name"
                    className="h-11 bg-card"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="full-name">Full Name</Label>
                <Input
                  id="full-name"
                  placeholder="Enter full name"
                  className="h-11 bg-card"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  className="h-11 bg-card"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  {!isOwner && (
                    <span className="text-xs font-medium text-muted-foreground">
                      Recommended
                    </span>
                  )}
                </div>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter phone number"
                  className="h-11 bg-card"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required={isOwner}
                />
              </div>

              {!isOwner && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="invite-code">Invite Code / Property Code</Label>
                    <span className="text-xs font-medium text-muted-foreground">
                      Optional
                    </span>
                  </div>
                  <Input
                    id="invite-code"
                    placeholder="Paste invite token from your landlord"
                    className="h-11 bg-card font-mono placeholder:font-sans"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    placeholder="Create a password"
                    className="h-11 bg-card pr-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <PasswordChecklist password={password} />
              </div>

              <div className="space-y-1">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Re-enter your password"
                  className="h-11 bg-card"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-start gap-2.5 pt-1 text-sm text-muted-foreground">
                <input
                  id="terms-agreement"
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 cursor-pointer rounded border-border accent-primary"
                  required
                />
                <span>
                  <label htmlFor="terms-agreement" className="cursor-pointer">
                    I agree to the
                  </label>{" "}
                  <Link
                    href="/terms"
                    className="font-medium text-primary hover:underline"
                  >
                    Terms of Service
                  </Link>{" "}
                  <label htmlFor="terms-agreement" className="cursor-pointer">
                    and
                  </label>{" "}
                  <Link
                    href="/privacy"
                    className="font-medium text-primary hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </div>

              <Button type="submit" className="mt-1 h-11 w-full" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isOwner ? "Create Owner Account" : "Create Tenant Account"}
              </Button>
            </form>

            <p className="border-t border-border pt-4 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Log in
              </Link>
            </p>
          </div>
        </div>

        <p className="pt-4 text-center text-xs text-muted-foreground lg:hidden">
          © 2027 Abodly · Web &amp; Native Mobile
        </p>
        <div className="hidden lg:block" aria-hidden="true" />
      </main>
    </div>
  );
}
