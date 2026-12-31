"use client";

import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  Wrench,
} from "lucide-react";
import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/shared/page-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import {
  type MaintenanceCategory,
  type MaintenancePriority,
  type MaintenanceRequest,
  type MaintenanceTriageResult,
  type Tenant,
  type Unit,
  type UploadResult,
  type Vendor,
} from "@/lib/schemas";
import { extractErrorMessage, formatDate } from "@/lib/utils";

const CATEGORIES: MaintenanceCategory[] = [
  "plumbing",
  "electrical",
  "appliance",
  "structural",
  "pest_control",
  "other",
];

const PRIORITIES: MaintenancePriority[] = ["low", "medium", "high", "urgent"];

interface AssignVendorResponse {
  token: string;
  expires_at: string;
  vendor_name: string;
  ticket_id: string;
}

export default function MaintenancePage() {
  const { activeOrg } = useAuth();
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create request dialog state
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [triaging, setTriaging] = useState(false);
  const [triageResult, setTriageResult] = useState<MaintenanceTriageResult | null>(null);
  const [triageConfirmed, setTriageConfirmed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    unit: "",
    tenant: "",
    title: "",
    description: "",
    category: "other" as MaintenanceCategory,
    priority: "medium" as MaintenancePriority,
    image_url: "",
  });

  // Assign vendor / magic link dialog state
  const [assignTicket, setAssignTicket] = useState<MaintenanceRequest | null>(null);
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [magicLink, setMagicLink] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadData = useCallback(async () => {
    if (!activeOrg) return;
    setLoading(true);
    setError(null);
    try {
      const [reqsData, unitsData, tenantsData, vendorsData] = await Promise.all([
        api.get<MaintenanceRequest[]>("/maintenance-requests/"),
        api.get<Unit[]>("/units/"),
        api.get<Tenant[]>("/tenants/"),
        api.get<Vendor[]>("/vendors/"),
      ]);
      setRequests(reqsData);
      setUnits(unitsData);
      setTenants(tenantsData);
      setVendors(vendorsData);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeOrg]);

  useEffect(() => {
    if (!activeOrg) return;
    let cancelled = false;
    async function fetchInitial() {
      try {
        const [reqsData, unitsData, tenantsData, vendorsData] = await Promise.all([
          api.get<MaintenanceRequest[]>("/maintenance-requests/"),
          api.get<Unit[]>("/units/"),
          api.get<Tenant[]>("/tenants/"),
          api.get<Vendor[]>("/vendors/"),
        ]);
        if (!cancelled) {
          setRequests(reqsData);
          setUnits(unitsData);
          setTenants(tenantsData);
          setVendors(vendorsData);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(extractErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void fetchInitial();
    return () => {
      cancelled = true;
    };
  }, [activeOrg]);

  function openDialog() {
    setForm({
      unit: units[0]?.id ?? "",
      tenant: "",
      title: "",
      description: "",
      category: "other",
      priority: "medium",
      image_url: "",
    });
    setTriageResult(null);
    setTriageConfirmed(false);
    setFormError(null);
    setOpen(true);
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "maintenance");
      const result = await api.upload<UploadResult>("/uploads/", formData);
      setForm((prev) => ({ ...prev, image_url: result.url }));
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function runAiTriage() {
    if (!form.title.trim() || !form.description.trim()) {
      setFormError("Enter both a title and description before running AI triage.");
      return;
    }
    setFormError(null);
    setTriaging(true);
    setTriageConfirmed(false);
    try {
      const result = await api.post<MaintenanceTriageResult>(
        "/maintenance-requests/triage/",
        {
          title: form.title,
          description: form.description,
        }
      );
      setTriageResult(result);
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setTriaging(false);
    }
  }

  function applyTriageSuggestion() {
    if (!triageResult) return;
    setForm((prev) => ({
      ...prev,
      category: triageResult.category,
      priority: triageResult.priority,
    }));
    setTriageConfirmed(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await api.post("/maintenance-requests/", {
        ...form,
        tenant: form.tenant || null,
      });
      setOpen(false);
      await loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function openAssignDialog(ticket: MaintenanceRequest) {
    setAssignTicket(ticket);
    setSelectedVendorId(ticket.vendor ?? vendors[0]?.id ?? "");
    setAssignError(null);
    setMagicLink(null);
    setCopiedLink(false);
  }

  async function handleAssignVendor(e: FormEvent) {
    e.preventDefault();
    if (!assignTicket || !selectedVendorId) return;
    setAssigning(true);
    setAssignError(null);
    try {
      const res = await api.post<AssignVendorResponse>(
        `/maintenance-requests/${assignTicket.id}/assign-vendor/`,
        { vendor_id: selectedVendorId }
      );
      const url = `${window.location.origin}/vendor-portal/${res.token}`;
      setMagicLink(url);
      await loadData();
    } catch (err) {
      setAssignError(extractErrorMessage(err));
    } finally {
      setAssigning(false);
    }
  }

  async function copyMagicLink() {
    if (!magicLink) return;
    await navigator.clipboard.writeText(magicLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Maintenance"
        description="Track repair requests, attach media, triage with Gemini AI, and dispatch vendors via magic links."
        action={
          <Button onClick={openDialog} disabled={units.length === 0}>
            <Plus className="h-4 w-4" />
            New request
          </Button>
        }
      />

      {loading ? (
        <LoadingState label="Loading maintenance requests..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No maintenance requests"
          description="Submit a repair ticket and optionally run AI triage to classify it."
          action={
            units.length > 0 ? <Button onClick={openDialog}>New request</Button> : undefined
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{req.title}</p>
                      {req.image_url && (
                        <a
                          href={req.image_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary hover:underline"
                          title="View attachment"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <p className="max-w-xs truncate text-xs text-muted-foreground">
                      {req.description}
                    </p>
                  </TableCell>
                  <TableCell>{req.unit_number ?? req.unit}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {req.category.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        req.priority === "urgent"
                          ? "destructive"
                          : req.priority === "high"
                            ? "warning"
                            : "secondary"
                      }
                      className="capitalize"
                    >
                      {req.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        req.status === "resolved" || req.status === "closed"
                          ? "success"
                          : "secondary"
                      }
                      className="capitalize"
                    >
                      {req.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {req.vendor_name ?? <span className="text-muted-foreground">Unassigned</span>}
                  </TableCell>
                  <TableCell>{formatDate(req.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openAssignDialog(req)}
                      disabled={vendors.length === 0}
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      Assign Vendor
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Create Request Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>New maintenance request</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  required
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.unit_number}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tenant (optional)</Label>
                <Select
                  value={form.tenant}
                  onChange={(e) => setForm({ ...form, tenant: e.target.value })}
                >
                  <option value="">None</option>
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.full_name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                placeholder="e.g., Water leaking under kitchen sink"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the issue and urgency..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>

            {/* Cloudinary Media Attachment */}
            <div className="space-y-2">
              <Label>Photo / video attachment (optional, max 10 MB)</Label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-muted">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  {uploading ? "Uploading..." : "Upload file"}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="sr-only"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                </label>
                {form.image_url && (
                  <a
                    href={form.image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Attachment uploaded
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {/* AI Triage Preview (Human-in-the-loop) */}
            <div className="space-y-3 rounded-lg border bg-muted/40 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Sparkles className="h-4 w-4 text-primary" />
                  AI Triage Assistant
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={runAiTriage}
                  disabled={triaging}
                >
                  {triaging ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Run AI Triage
                </Button>
              </div>

              {triageResult && (
                <div className="space-y-2 rounded-md border bg-card p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground">Suggested:</span>
                    <Badge variant="outline" className="capitalize">
                      {triageResult.category.replace("_", " ")}
                    </Badge>
                    <Badge
                      variant={
                        triageResult.priority === "urgent" ? "destructive" : "warning"
                      }
                      className="capitalize"
                    >
                      {triageResult.priority}
                    </Badge>
                  </div>
                  {triageResult.reasoning && (
                    <p className="text-xs text-muted-foreground">{triageResult.reasoning}</p>
                  )}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    {triageConfirmed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <Check className="h-3.5 w-3.5" />
                        Applied to form
                      </span>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={applyTriageSuggestion}
                      >
                        Apply suggestion
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as MaintenanceCategory })
                  }
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.replace("_", " ")}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value as MaintenancePriority })
                  }
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || uploading}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit request
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign Vendor & Magic Link Dialog */}
      <Dialog
        open={Boolean(assignTicket)}
        onOpenChange={(o) => !o && setAssignTicket(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign vendor &amp; generate magic link</DialogTitle>
            <DialogDescription>
              {assignTicket?.title} — sends the vendor a secure expiring work-order link.
            </DialogDescription>
          </DialogHeader>

          {magicLink ? (
            <div className="space-y-4">
              <div className="space-y-2 rounded-lg border bg-muted/40 p-3.5 text-sm">
                <p className="font-medium text-emerald-700 dark:text-emerald-400">
                  Vendor assigned! Share this magic link:
                </p>
                <p className="break-all font-mono text-xs">{magicLink}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={copyMagicLink}>
                  {copiedLink ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copiedLink ? "Copied!" : "Copy link"}
                </Button>
                <Button onClick={() => setAssignTicket(null)}>Done</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAssignVendor} className="space-y-4">
              {assignError && (
                <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                  {assignError}
                </p>
              )}
              <div className="space-y-1.5">
                <Label>Select vendor</Label>
                <Select
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  required
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.specialty.replace("_", " ")})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAssignTicket(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={assigning}>
                  {assigning && <Loader2 className="h-4 w-4 animate-spin" />}
                  Assign &amp; Generate Link
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
