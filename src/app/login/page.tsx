"use client";

import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { AbodlyLogo, AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { extractErrorMessage } from "@/lib/utils";
import { getActiveOrgId } from "@/lib/api";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const signedInUser = await login({ email, password });
      const activeMemberships = (signedInUser?.memberships ?? []).filter(
        (membership) => membership.is_active
      );
      if (activeMemberships.length === 0) {
        router.replace("/unauthorized");
        return;
      }
      const preferredOrgId = getActiveOrgId();
      const chosenMembership =
        activeMemberships.find(
          (membership) => membership.organization.id === preferredOrgId
        ) ?? activeMemberships[0];
      if (chosenMembership.role === "tenant") {
        router.replace("/tenant-portal");
      } else {
        router.replace("/dashboard");
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* Left Slate Dark Brand Panel */}
      <aside className="hidden bg-slate-dark bg-arch-grid border-r border-white/10 p-10 text-white lg:flex lg:w-[45%] lg:flex-col lg:justify-between xl:p-12">
        <AbodlyLogo variant="dark" href="/" className="h-8 w-auto" />

        <div className="space-y-6">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
            Every property, lease, and repair in one crisp workspace.
          </h1>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" />
              Strict per-organization isolation &amp; role-based access
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" />
              Automated Razorpay rent collection &amp; credit ledger
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" />
              Gemini AI maintenance triage &amp; vendor magic links
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400">
          © 2027 Abodly · Property, Tenant &amp; Maintenance SaaS
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-1 flex-col justify-between bg-card p-6 sm:p-10 lg:w-[55%]">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <AbodlyLogoAdaptive href="/" className="h-7 w-auto" />
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <div className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-3xl font-bold tracking-tight">
                Welcome back
              </h2>
              <p className="text-sm text-muted-foreground">
                Sign in to your Abodly workspace.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-error/20 bg-error-bg px-4 py-3 text-sm text-error dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter email address"
                  className="h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-11 pr-11"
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
              </div>

              <Button type="submit" className="h-11 w-full" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary hover:underline"
              >
                Sign up
              </Link>
            </p>

            <div className="border-t border-border pt-4 text-xs text-muted-foreground">
              External repair vendor? Open the magic link sent by your property
              manager — no login required.
            </div>
          </div>
        </div>

        <div className="h-4" />
      </main>
    </div>
  );
}
