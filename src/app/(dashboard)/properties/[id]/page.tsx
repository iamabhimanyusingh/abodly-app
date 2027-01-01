"use client";

import { ArrowLeft, Building2, Loader2, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { type Property, type Unit } from "@/lib/schemas";
import { extractErrorMessage, formatCurrency } from "@/lib/utils";

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { activeOrg, activeRole } = useAuth();
  const canManage = activeRole === "owner" || activeRole === "admin";
  const [property, setProperty] = useState<Property | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    unit_number: "",
    floor: "",
    bedrooms: 1,
    bathrooms: 1,
    monthly_rent: "",
    deposit_amount: "0",
    status: "vacant" as Unit["status"],
  });

  const loadDetail = useCallback(async () => {
    if (!activeOrg || !id) return;
    setLoading(true);
    setError(null);
    try {
      const [prop, propUnits] = await Promise.all([
        api.get<Property>(`/properties/${id}/`),
        api.get<Unit[]>(`/units/?property_id=${id}`),
      ]);
      setProperty(prop);
      setUnits(propUnits);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [activeOrg, id]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!activeOrg || !id) return;
      try {
        const [prop, propUnits] = await Promise.all([
          api.get<Property>(`/properties/${id}/`),
          api.get<Unit[]>(`/units/?property_id=${id}`),
        ]);
        if (active) {
          setProperty(prop);
          setUnits(propUnits);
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
  }, [activeOrg, id]);

  async function handleAddUnit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await api.post("/units/", { ...form, property: id });
      setOpen(false);
      setForm({
        unit_number: "",
        floor: "",
        bedrooms: 1,
        bathrooms: 1,
        monthly_rent: "",
        deposit_amount: "0",
        status: "vacant",
      });
      await loadDetail();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading property details..." />;
  if (error || !property) {
    return <ErrorState message={error ?? "Property not found."} onRetry={loadDetail} />;
  }

  const occupied = units.filter((u) => u.status === "occupied").length;
  const vacant = units.filter((u) => u.status === "vacant").length;
  const occupancyPct = units.length > 0 ? ((occupied / units.length) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-6">
      <Link
        href="/properties"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Properties
      </Link>

      <PageHeader
        title={property.name}
        description={`${property.address_line1}, ${property.city}, ${property.state} ${property.postal_code}`}
        action={
          canManage ? (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              Add unit
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Type</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-semibold capitalize">{property.property_type}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Location</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="font-semibold">{property.city}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Units</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-xl font-bold">{units.length}</p>
            <p className="text-xs text-muted-foreground">
              {occupied} occupied · {vacant} vacant
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Occupancy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-xl font-bold text-primary">{occupancyPct}%</p>
          </CardContent>
        </Card>
      </div>

      {units.length === 0 ? (
        <EmptyState
          title="No units in this property"
          description="Add your first rentable unit to start assigning leases."
          action={canManage ? <Button onClick={() => setOpen(true)}>Add unit</Button> : undefined}
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Unit</TableHead>
                <TableHead>Floor</TableHead>
                <TableHead>Layout</TableHead>
                <TableHead>Monthly Rent</TableHead>
                <TableHead>Deposit</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-mono font-semibold">{u.unit_number}</TableCell>
                  <TableCell>{u.floor || "—"}</TableCell>
                  <TableCell>
                    {u.bedrooms} bed · {u.bathrooms} bath
                  </TableCell>
                  <TableCell className="font-mono">
                    {formatCurrency(u.monthly_rent, activeOrg?.currency)}
                  </TableCell>
                  <TableCell className="font-mono">
                    {formatCurrency(u.deposit_amount ?? 0, activeOrg?.currency)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        u.status === "occupied"
                          ? "success"
                          : u.status === "maintenance"
                            ? "warning"
                            : "secondary"
                      }
                    >
                      {u.status}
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
            <DialogTitle>Add unit to {property.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddUnit} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Unit number</Label>
                <Input
                  value={form.unit_number}
                  onChange={(e) => setForm({ ...form, unit_number: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Floor</Label>
                <Input
                  value={form.floor}
                  onChange={(e) => setForm({ ...form, floor: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Bedrooms</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.bedrooms}
                  onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Bathrooms</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.bathrooms}
                  onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as Unit["status"] })
                  }
                >
                  <option value="vacant">Vacant</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Monthly rent</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.monthly_rent}
                  onChange={(e) => setForm({ ...form, monthly_rent: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Deposit</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.deposit_amount}
                  onChange={(e) => setForm({ ...form, deposit_amount: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Add unit
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
