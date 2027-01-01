"use client";

import { AlertTriangle, CheckCircle2, Loader2, Wrench } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";

import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { type VendorPortalData } from "@/lib/schemas";
import { extractErrorMessage, formatDate } from "@/lib/utils";

function VendorMagicLinkPortalContent() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<VendorPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState("in_progress");
  const [actualCost, setActualCost] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get<VendorPortalData>(`/vendor-portal/${token}/`, {
          skipAuth: true,
          skipOrg: true,
        });
        if (active) {
          setData(res);
          setStatus(res.ticket.status === "open" ? "in_progress" : res.ticket.status);
          setActualCost(res.ticket.actual_cost ? String(res.ticket.actual_cost) : "");
        }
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

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await api.patch(
        `/vendor-portal/${token}/`,
        {
          status,
          ...(actualCost !== "" ? { actual_cost: actualCost } : {}),
        },
        { skipAuth: true, skipOrg: true }
      );
      setSaved(true);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-6">
        <AbodlyLogoAdaptive href="/" className="h-8 w-auto" />
      </div>

      {loading ? (
        <Card className="w-full max-w-lg p-8 text-center text-sm text-muted-foreground">
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-primary" />
          Loading work order...
        </Card>
      ) : !data ? (
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-warning-bg text-warning">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <CardTitle className="font-display text-2xl">Link expired or invalid</CardTitle>
            <CardDescription>
              {error ??
                "This vendor magic link is no longer active. Please ask the property manager to generate a fresh link."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Return to Abodly
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full max-w-xl">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Wrench className="h-3.5 w-3.5" />
                {data.organization_name}
              </span>
              <span className="text-xs text-muted-foreground">
                Expires {formatDate(data.expires_at)}
              </span>
            </div>
            <CardTitle className="font-display text-2xl">{data.ticket.title}</CardTitle>
            <CardDescription>
              Assigned to <strong>{data.vendor_name}</strong> · {data.ticket.property_name} — Unit{" "}
              {data.ticket.unit_number}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="capitalize">
                {data.ticket.category.replace("_", " ")}
              </Badge>
              <Badge
                variant={data.ticket.priority === "urgent" ? "destructive" : "warning"}
                className="capitalize"
              >
                {data.ticket.priority} priority
              </Badge>
            </div>

            <div className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed">
              {data.ticket.description}
            </div>

            {saved && (
              <div className="flex items-center gap-2 rounded-lg bg-success-bg px-3.5 py-2.5 text-sm text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                Work order updated successfully.
              </div>
            )}

            {error && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {error}
              </p>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Job status</Label>
                  <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="in_progress">In Progress</option>
                    <option value="on_hold">On Hold</option>
                    <option value="resolved">Resolved</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Actual cost (optional)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={actualCost}
                    onChange={(e) => setActualCost(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Work Order
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function VendorMagicLinkPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <VendorMagicLinkPortalContent />
    </Suspense>
  );
}
