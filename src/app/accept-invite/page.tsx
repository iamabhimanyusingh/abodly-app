"use client";

import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, setActiveOrgId, setTokens } from "@/lib/api";
import { type RegisterResponse, type StaffInvite } from "@/lib/schemas";
import { extractErrorMessage } from "@/lib/utils";

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const token = searchParams.get("token") ?? "";

  const [invite, setInvite] = useState<StaffInvite | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState<string | null>(
    token ? null : "Missing invitation token."
  );

  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      try {
        const data = await api.get<StaffInvite>(
          `/auth/invites/accept/?token=${encodeURIComponent(token)}`,
          { skipAuth: true, skipOrg: true }
        );
        if (active) setInvite(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  async function handleAccept(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const data = await api.post<RegisterResponse>(
        "/auth/invites/accept/",
        { token, full_name: fullName, password },
        { skipAuth: true, skipOrg: true }
      );
      setTokens(data.tokens.access, data.tokens.refresh);
      setActiveOrgId(data.organization.id);
      await refreshUser();
      router.replace("/dashboard");
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <Card className="w-full max-w-md p-8 text-center text-sm text-muted-foreground">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-primary" />
        Verifying invitation...
      </Card>
    );
  }

  if (!invite || invite.status !== "pending" || invite.is_expired) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-error-bg text-error">
            <AlertCircle className="h-5 w-5" />
          </div>
          <CardTitle className="font-display text-2xl">Invitation unavailable</CardTitle>
          <CardDescription>
            {error ??
              "This invitation has already been used, revoked, or expired."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/login">
            <Button className="w-full">Go to Sign In</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-primary">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <CardTitle className="font-display text-2xl">Join {invite.organization_name}</CardTitle>
        <div className="text-sm text-muted-foreground">
          You&apos;ve been invited as{" "}
          <Badge variant="secondary" className="capitalize">
            {invite.role}
          </Badge>{" "}
          for <span className="font-medium text-foreground">{invite.email}</span>.
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAccept} className="space-y-4">
          {error && (
            <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
              {error}
            </p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="full_name">Full name</Label>
            <Input
              id="full_name"
              placeholder="Enter full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Create password</Label>
            <Input
              id="password"
              type="password"
              minLength={8}
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="h-11 w-full" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Accept Invitation
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-6">
        <AbodlyLogoAdaptive href="/" className="h-8 w-auto" />
      </div>
      <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
        <AcceptInviteContent />
      </Suspense>
    </div>
  );
}
