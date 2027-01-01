"use client";

import { AlertCircle, Eye, EyeOff, Home, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { PasswordChecklist } from "@/components/shared/password-checklist";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, setActiveOrgId, setTokens } from "@/lib/api";
import { type RegisterResponse, tenantSignupSchema } from "@/lib/schemas";
import { extractErrorMessage } from "@/lib/utils";

export default function TenantSignupPage() {
  const { register, refreshUser } = useAuth();
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setConfirmError(null);

    const parsedResult = tenantSignupSchema.safeParse({
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      inviteCode: inviteCode.trim(),
      password,
      confirmPassword,
    });

    if (!parsedResult.success) {
      const confirmIssue = parsedResult.error.issues.find((issue) =>
        issue.path.includes("confirmPassword")
      );
      if (confirmIssue) {
        setConfirmError(confirmIssue.message);
        return;
      }
      setError(parsedResult.error.issues[0]?.message ?? "Please check your inputs.");
      return;
    }

    setSubmitting(true);
    try {
      const trimmedCode = inviteCode.trim();
      if (trimmedCode) {
        const data = await api.post<RegisterResponse>(
          "/auth/invites/accept/",
          {
            token: trimmedCode,
            full_name: fullName.trim(),
            phone: phone.trim(),
            password,
          },
          { skipAuth: true, skipOrg: true }
        );
        setTokens(data.tokens.access, data.tokens.refresh);
        setActiveOrgId(data.organization.id);
        await refreshUser();
      } else {
        await register({
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          organization_name: `${fullName.trim()}'s Home`,
          password,
          role: "tenant",
        });
      }
      router.replace("/tenant-portal");
    } catch (requestError) {
      setError(extractErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <AbodlyLogoAdaptive href="/" className="h-7 w-auto" />
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="mb-6 space-y-1.5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
              <Home className="h-5 w-5" />
            </div>
            <h1 className="pt-2 font-display text-2xl font-bold tracking-tight">
              Create your tenant account
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter your invite code to link directly to your landlord&apos;s property, or sign up to access the Tenant Portal.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-lg border border-error/20 bg-error-bg px-3.5 py-2.5 text-sm text-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="tenant-full-name">Full name</Label>
              <Input
                id="tenant-full-name"
                required
                placeholder="Enter full name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tenant-email">Email address</Label>
              <Input
                id="tenant-email"
                type="email"
                required
                placeholder="Enter email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tenant-phone">Phone number</Label>
              <Input
                id="tenant-phone"
                placeholder="Enter phone number"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tenant-invite-code">Invite / Organization code (optional)</Label>
              <Input
                id="tenant-invite-code"
                placeholder="Paste invite token from your landlord"
                value={inviteCode}
                onChange={(event) => setInviteCode(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tenant-password">Password</Label>
              <div className="relative">
                <Input
                  id="tenant-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  placeholder="Create a strong password"
                  className="pr-10"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <PasswordChecklist password={password} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tenant-confirm-password">Confirm password</Label>
              <div className="relative">
                <Input
                  id="tenant-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  placeholder="Re-enter your password"
                  className="pr-10"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (confirmError) setConfirmError(null);
                  }}
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {confirmError && (
                <p className="text-xs text-destructive">{confirmError}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create tenant account
            </Button>
          </form>

          <div className="mt-6 space-y-2 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            <p>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </p>
            <p>
              Are you a property owner or manager?{" "}
              <Link href="/register" className="font-semibold text-primary hover:underline">
                Create an organization
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
