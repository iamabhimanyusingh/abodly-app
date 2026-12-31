"use client";

import { Loader2, Plus } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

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
import { api } from "@/lib/api";
import { type MaintenanceCategory, type Vendor } from "@/lib/schemas";
import { extractErrorMessage } from "@/lib/utils";

const SPECIALTIES: MaintenanceCategory[] = [
  "plumbing",
  "electrical",
  "appliance",
  "structural",
  "pest_control",
  "other",
];

export default function VendorsPage() {
  const { activeOrg } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    company: "",
    specialty: "plumbing" as MaintenanceCategory,
    email: "",
    phone: "",
  });

  const loadVendors = useCallback(async () => {
    if (!activeOrg) return;
    setLoading(true);
    setError(null);
    try {
      setVendors(await api.get<Vendor[]>("/vendors/"));
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeOrg]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!activeOrg) return;
      try {
        const data = await api.get<Vendor[]>("/vendors/");
        if (active) {
          setVendors(data);
          setError(null);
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
  }, [activeOrg]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await api.post("/vendors/", form);
      setOpen(false);
      setForm({ name: "", company: "", specialty: "plumbing", email: "", phone: "" });
      await loadVendors();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors"
        description="Manage external repair contractors and dispatch via magic links."
        action={
          <Button onClick={() => { setFormError(null); setOpen(true); }}>
            <Plus className="h-4 w-4" />
            Add vendor
          </Button>
        }
      />

      {loading ? (
        <LoadingState label="Loading vendors..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadVendors} />
      ) : vendors.length === 0 ? (
        <EmptyState
          title="No vendors yet"
          description="Add plumbers, electricians, and repair pros to dispatch maintenance tickets."
          action={<Button onClick={() => setOpen(true)}>Add vendor</Button>}
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Specialty</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Open Tickets</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vendors.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="font-medium">{v.name}</TableCell>
                  <TableCell>{v.company || "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {v.specialty.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{v.email}</p>
                    <p className="text-xs text-muted-foreground">{v.phone || "—"}</p>
                  </TableCell>
                  <TableCell className="font-mono">{v.open_tickets_count ?? 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add vendor</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Company (optional)</Label>
                <Input
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Specialty</Label>
              <Select
                value={form.specialty}
                onChange={(e) =>
                  setForm({ ...form, specialty: e.target.value as MaintenanceCategory })
                }
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Add vendor
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
