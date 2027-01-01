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
import { type Lease, type Tenant, type Unit } from "@/lib/schemas";
import { extractErrorMessage, formatCurrency, formatDate } from "@/lib/utils";

export default function LeasesPage() {
  const { activeOrg, activeRole } = useAuth();
  const canManage = activeRole === "owner" || activeRole === "admin";
  const [leases, setLeases] = useState<Lease[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    unit: "",
    tenant: "",
    start_date: "",
    end_date: "",
    monthly_rent: "",
    deposit_amount: "0",
    rent_due_day: 1,
    status: "active" as Lease["status"],
  });

  const loadData = useCallback(async () => {
    if (!activeOrg) return;
    setLoading(true);
    setError(null);
    try {
      const [leasesData, unitsData, tenantsData] = await Promise.all([
        api.get<Lease[]>("/leases/"),
        api.get<Unit[]>("/units/"),
        api.get<Tenant[]>("/tenants/"),
      ]);
      setLeases(leasesData);
      setUnits(unitsData);
      setTenants(tenantsData);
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
        const [leasesData, unitsData, tenantsData] = await Promise.all([
          api.get<Lease[]>("/leases/"),
          api.get<Unit[]>("/units/"),
          api.get<Tenant[]>("/tenants/"),
        ]);
        if (active) {
          setLeases(leasesData);
          setUnits(unitsData);
          setTenants(tenantsData);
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

  function openDialog() {
    const firstUnit = units[0];
    setForm({
      unit: firstUnit?.id ?? "",
      tenant: tenants[0]?.id ?? "",
      start_date: "",
      end_date: "",
      monthly_rent: firstUnit ? String(firstUnit.monthly_rent) : "",
      deposit_amount: firstUnit ? String(firstUnit.deposit_amount ?? "0") : "0",
      rent_due_day: 1,
      status: "active",
    });
    setFormError(null);
    setOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await api.post("/leases/", form);
      setOpen(false);
      await loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const canCreate = canManage && units.length > 0 && tenants.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leases"
        description="Track rental agreements and automatic unit occupancy."
        action={
          canManage ? (
            <Button onClick={openDialog} disabled={!canCreate}>
              <Plus className="h-4 w-4" />
              Create lease
            </Button>
          ) : undefined
        }
      />

      {loading ? (
        <LoadingState label="Loading leases..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : leases.length === 0 ? (
        <EmptyState
          title="No leases yet"
          description={
            canCreate
              ? "Create a lease to link a tenant to a unit."
              : "Add at least one unit and one tenant before creating a lease."
          }
          action={
            canCreate ? <Button onClick={openDialog}>Create lease</Button> : undefined
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Monthly Rent</TableHead>
                <TableHead>Due Day</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leases.map((lease) => (
                <TableRow key={lease.id}>
                  <TableCell className="font-medium">
                    {lease.tenant_name ?? lease.tenant}
                  </TableCell>
                  <TableCell>{lease.unit_number ?? lease.unit}</TableCell>
                  <TableCell>
                    {formatDate(lease.start_date)} – {formatDate(lease.end_date)}
                  </TableCell>
                  <TableCell>
                    {formatCurrency(lease.monthly_rent, activeOrg?.currency)}
                  </TableCell>
                  <TableCell>Day {lease.rent_due_day}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        lease.status === "active"
                          ? "success"
                          : lease.status === "draft"
                            ? "secondary"
                            : "warning"
                      }
                    >
                      {lease.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create lease</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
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
                      {u.unit_number} ({u.status})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tenant</Label>
                <Select
                  value={form.tenant}
                  onChange={(e) => setForm({ ...form, tenant: e.target.value })}
                  required
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.full_name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Start date</Label>
                <Input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>End date</Label>
                <Input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Monthly rent</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.monthly_rent}
                  onChange={(e) => setForm({ ...form, monthly_rent: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Deposit</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.deposit_amount}
                  onChange={(e) => setForm({ ...form, deposit_amount: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Due day (1–28)</Label>
                <Input
                  type="number"
                  min={1}
                  max={28}
                  value={form.rent_due_day}
                  onChange={(e) =>
                    setForm({ ...form, rent_due_day: Number(e.target.value) })
                  }
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as Lease["status"] })
                }
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Create lease
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
