"use client";

import {
  Building2,
  DoorOpen,
  LayoutGrid,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Table2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { type Property, type Unit } from "@/lib/schemas";
import { cn, extractErrorMessage, formatCurrency } from "@/lib/utils";

const INITIAL_PROP = {
  name: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
  property_type: "residential" as Property["property_type"],
  total_units: 0,
};

const INITIAL_UNIT = {
  property: "",
  unit_number: "",
  floor: "",
  bedrooms: 1,
  bathrooms: 1,
  area_sqft: "",
  monthly_rent: "",
  deposit_amount: "0",
  status: "vacant" as Unit["status"],
};

export default function PropertiesPage() {
  const { activeOrg, activeRole } = useAuth();
  const canManage = activeRole === "owner" || activeRole === "admin";
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const [propDialogOpen, setPropDialogOpen] = useState(false);
  const [editingProp, setEditingProp] = useState<Property | null>(null);
  const [propForm, setPropForm] = useState(INITIAL_PROP);

  const [unitDialogOpen, setUnitDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [unitForm, setUnitForm] = useState(INITIAL_UNIT);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!activeOrg) return;
    setLoading(true);
    setError(null);
    try {
      const [propsData, unitsData] = await Promise.all([
        api.get<Property[]>("/properties/"),
        api.get<Unit[]>("/units/"),
      ]);
      setProperties(propsData);
      setUnits(unitsData);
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
        const [propsData, unitsData] = await Promise.all([
          api.get<Property[]>("/properties/"),
          api.get<Unit[]>("/units/"),
        ]);
        if (active) {
          setProperties(propsData);
          setUnits(unitsData);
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

  function openNewProperty() {
    setEditingProp(null);
    setPropForm(INITIAL_PROP);
    setFormError(null);
    setPropDialogOpen(true);
  }

  function openEditProperty(p: Property) {
    setEditingProp(p);
    setPropForm({
      name: p.name,
      address_line1: p.address_line1,
      address_line2: p.address_line2 || "",
      city: p.city,
      state: p.state,
      postal_code: p.postal_code,
      country: p.country || "India",
      property_type: p.property_type,
      total_units: p.total_units,
    });
    setFormError(null);
    setPropDialogOpen(true);
  }

  async function saveProperty(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      if (editingProp) {
        await api.patch(`/properties/${editingProp.id}/`, propForm);
      } else {
        await api.post("/properties/", propForm);
      }
      setPropDialogOpen(false);
      await loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function openNewUnit() {
    setEditingUnit(null);
    setUnitForm({ ...INITIAL_UNIT, property: properties[0]?.id ?? "" });
    setFormError(null);
    setUnitDialogOpen(true);
  }

  function openEditUnit(u: Unit) {
    setEditingUnit(u);
    setUnitForm({
      property: u.property,
      unit_number: u.unit_number,
      floor: u.floor || "",
      bedrooms: u.bedrooms,
      bathrooms: u.bathrooms,
      area_sqft: u.area_sqft ? String(u.area_sqft) : "",
      monthly_rent: String(u.monthly_rent),
      deposit_amount: String(u.deposit_amount ?? "0"),
      status: u.status,
    });
    setFormError(null);
    setUnitDialogOpen(true);
  }

  async function saveUnit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    const payload = {
      ...unitForm,
      area_sqft: unitForm.area_sqft ? unitForm.area_sqft : null,
    };
    try {
      if (editingUnit) {
        await api.patch(`/units/${editingUnit.id}/`, payload);
      } else {
        await api.post("/units/", payload);
      }
      setUnitDialogOpen(false);
      await loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const propertyNameById = new Map(properties.map((p) => [p.id, p.name]));
  const occupiedCount = units.filter((u) => u.status === "occupied").length;
  const vacantCount = units.filter((u) => u.status === "vacant").length;
  const occupancyRate =
    units.length > 0 ? ((occupiedCount / units.length) * 100).toFixed(1) : "0.0";
  const avgRent =
    units.length > 0
      ? units.reduce((acc, u) => acc + Number(u.monthly_rent || 0), 0) / units.length
      : 0;

  const filteredProperties = properties.filter((p) =>
    typeFilter === "all" ? true : p.property_type === typeFilter
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Properties & Units"
        description={`${properties.length} buildings · ${units.length} total units`}
        action={
          canManage ? (
            <>
              <Button variant="outline" onClick={openNewUnit} disabled={properties.length === 0}>
                <Plus className="h-4 w-4" />
                Add unit
              </Button>
              <Button onClick={openNewProperty}>
                <Plus className="h-4 w-4" />
                Add property
              </Button>
            </>
          ) : undefined
        }
      />

      {/* 4 KPI Summary Cards */}
      {!loading && !error && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted-foreground">
                Total Properties
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-container text-primary">
                <Building2 className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-2xl font-bold tabular-nums">
              {properties.length}
            </p>
            <p className="text-xs text-muted-foreground">Active buildings in portfolio</p>
          </article>

          <article className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted-foreground">Total Units</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-container text-primary">
                <DoorOpen className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-2xl font-bold tabular-nums">{units.length}</p>
            <p className="text-xs text-muted-foreground">
              {occupiedCount} occupied · {vacantCount} vacant
            </p>
          </article>

          <article className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted-foreground">
                Occupancy Rate
              </span>
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-xs font-semibold text-[#14532D] dark:text-[#BBF7D0]">
                {Number(occupancyRate) >= 80 ? "Healthy" : "Growing"}
              </span>
            </div>
            <p className="font-display text-2xl font-bold tabular-nums">{occupancyRate}%</p>
            <p className="text-xs text-muted-foreground">Across all units</p>
          </article>

          <article className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted-foreground">
                Avg. Monthly Rent
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-2xl font-bold tabular-nums">
              {formatCurrency(avgRent, activeOrg?.currency)}
            </p>
            <p className="text-xs text-muted-foreground">Average unit rent</p>
          </article>
        </section>
      )}

      {loading ? (
        <LoadingState label="Loading properties and units..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <Tabs defaultValue="properties">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="properties">Properties ({properties.length})</TabsTrigger>
              <TabsTrigger value="units">Units ({units.length})</TabsTrigger>
            </TabsList>

            <div className="flex flex-wrap items-center gap-2">
              {["all", "residential", "commercial", "mixed"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTypeFilter(f)}
                  className={cn(
                    "h-8 rounded-full px-3 text-xs font-semibold capitalize transition-colors",
                    typeFilter === f
                      ? "bg-primary text-white"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f === "all" ? "All" : f}
                </button>
              ))}

              <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded px-2.5 text-xs font-semibold",
                    viewMode === "grid"
                      ? "bg-primary-container text-on-primary-container"
                      : "text-muted-foreground"
                  )}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded px-2.5 text-xs font-semibold",
                    viewMode === "table"
                      ? "bg-primary-container text-on-primary-container"
                      : "text-muted-foreground"
                  )}
                >
                  <Table2 className="h-3.5 w-3.5" />
                  Table
                </button>
              </div>
            </div>
          </div>

          <TabsContent value="properties">
            {filteredProperties.length === 0 ? (
              <EmptyState
                title="No properties found"
                description="Add your first building or complex to start tracking units and leases."
                action={canManage ? <Button onClick={openNewProperty}>Add property</Button> : undefined}
              />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredProperties.map((prop) => {
                  const propUnits = units.filter((u) => u.property === prop.id);
                  const propOcc = propUnits.filter((u) => u.status === "occupied").length;
                  const pct =
                    propUnits.length > 0
                      ? Math.round((propOcc / propUnits.length) * 100)
                      : 0;
                  return (
                    <article
                      key={prop.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-border-strong"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container text-primary">
                            <Building2 className="h-5 w-5" />
                          </span>
                          <div>
                            <Link
                              href={`/properties/${prop.id}`}
                              className="font-display text-lg font-bold hover:text-primary hover:underline"
                            >
                              {prop.name}
                            </Link>
                            <p className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              {prop.city}, {prop.state}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="capitalize">
                          {prop.property_type}
                        </Badge>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground">Occupancy</span>
                          <span className="font-mono tabular-nums">
                            {propOcc} / {propUnits.length} units ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-border pt-3">
                        <Link
                          href={`/properties/${prop.id}`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          View details &amp; units →
                        </Link>
                        {canManage && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditProperty(prop)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>City / State</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Units</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProperties.map((prop) => (
                      <TableRow key={prop.id}>
                        <TableCell>
                          <Link
                            href={`/properties/${prop.id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {prop.name}
                          </Link>
                          <p className="text-xs text-muted-foreground">{prop.address_line1}</p>
                        </TableCell>
                        <TableCell>
                          {prop.city}, {prop.state}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">
                            {prop.property_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono tabular-nums">
                          {prop.unit_count ?? 0} / {prop.total_units}
                        </TableCell>
                        <TableCell className="text-right">
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditProperty(prop)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="units">
            {units.length === 0 ? (
              <EmptyState
                title="No units yet"
                description="Add rentable units inside your properties."
                action={
                  canManage ? (
                    <Button onClick={openNewUnit} disabled={properties.length === 0}>
                      Add unit
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Unit</TableHead>
                      <TableHead>Property</TableHead>
                      <TableHead>Floor / Beds</TableHead>
                      <TableHead>Monthly Rent</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {units.map((unit) => (
                      <TableRow key={unit.id}>
                        <TableCell className="font-mono font-semibold">
                          {unit.unit_number}
                        </TableCell>
                        <TableCell>{propertyNameById.get(unit.property) ?? "—"}</TableCell>
                        <TableCell>
                          {unit.floor ? `Fl ${unit.floor} · ` : ""}
                          {unit.bedrooms}BHK
                        </TableCell>
                        <TableCell className="font-mono tabular-nums">
                          {formatCurrency(unit.monthly_rent, activeOrg?.currency)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              unit.status === "occupied"
                                ? "success"
                                : unit.status === "maintenance"
                                  ? "warning"
                                  : "secondary"
                            }
                            className="capitalize"
                          >
                            {unit.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditUnit(unit)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Property Dialog */}
      <Dialog open={propDialogOpen} onOpenChange={setPropDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProp ? "Edit property" : "Add property"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveProperty} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={propForm.name}
                onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Address line 1</Label>
              <Input
                value={propForm.address_line1}
                onChange={(e) => setPropForm({ ...propForm, address_line1: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  value={propForm.city}
                  onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  value={propForm.state}
                  onChange={(e) => setPropForm({ ...propForm, state: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Postal code</Label>
                <Input
                  value={propForm.postal_code}
                  onChange={(e) => setPropForm({ ...propForm, postal_code: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={propForm.property_type}
                  onChange={(e) =>
                    setPropForm({
                      ...propForm,
                      property_type: e.target.value as Property["property_type"],
                    })
                  }
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="mixed">Mixed</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Total units</Label>
                <Input
                  type="number"
                  min={0}
                  value={propForm.total_units}
                  onChange={(e) =>
                    setPropForm({ ...propForm, total_units: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPropDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingProp ? "Save changes" : "Create property"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Unit Dialog */}
      <Dialog open={unitDialogOpen} onOpenChange={setUnitDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUnit ? "Edit unit" : "Add unit"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveUnit} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}
            <div className="space-y-2">
              <Label>Property</Label>
              <Select
                value={unitForm.property}
                onChange={(e) => setUnitForm({ ...unitForm, property: e.target.value })}
                required
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Unit number</Label>
                <Input
                  value={unitForm.unit_number}
                  onChange={(e) => setUnitForm({ ...unitForm, unit_number: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Floor</Label>
                <Input
                  value={unitForm.floor}
                  onChange={(e) => setUnitForm({ ...unitForm, floor: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Bedrooms</Label>
                <Input
                  type="number"
                  min={0}
                  value={unitForm.bedrooms}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, bedrooms: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Bathrooms</Label>
                <Input
                  type="number"
                  min={0}
                  value={unitForm.bathrooms}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, bathrooms: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={unitForm.status}
                  onChange={(e) =>
                    setUnitForm({ ...unitForm, status: e.target.value as Unit["status"] })
                  }
                >
                  <option value="vacant">Vacant</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Monthly rent</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={unitForm.monthly_rent}
                  onChange={(e) => setUnitForm({ ...unitForm, monthly_rent: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Deposit</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={unitForm.deposit_amount}
                  onChange={(e) => setUnitForm({ ...unitForm, deposit_amount: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setUnitDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingUnit ? "Save changes" : "Create unit"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
