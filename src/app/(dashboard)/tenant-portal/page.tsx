"use client";

import { CheckCircle2, FileText, Loader2, ReceiptIndianRupee } from "lucide-react";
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
import { type Invoice, type Lease, type RentCredit } from "@/lib/schemas";
import { extractErrorMessage, formatCurrency, formatDate } from "@/lib/utils";

export default function TenantPortalPage() {
  const { activeOrg } = useAuth();
  const [leases, setLeases] = useState<Lease[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [credits, setCredits] = useState<RentCredit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [creditInvoice, setCreditInvoice] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!activeOrg) return;
    setLoading(true);
    setError(null);
    try {
      const [l, i, c] = await Promise.all([
        api.get<Lease[]>("/leases/"),
        api.get<Invoice[]>("/invoices/"),
        api.get<RentCredit[]>("/rent-credits/"),
      ]);
      setLeases(l);
      setInvoices(i);
      setCredits(c);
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
        const [l, i, c] = await Promise.all([
          api.get<Lease[]>("/leases/"),
          api.get<Invoice[]>("/invoices/"),
          api.get<RentCredit[]>("/rent-credits/"),
        ]);
        if (active) {
          setLeases(l);
          setInvoices(i);
          setCredits(c);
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

  async function submitCredit(e: FormEvent) {
    e.preventDefault();
    if (!creditInvoice) return;
    setSaving(true);
    setFormError(null);
    try {
      await api.post("/rent-credits/", {
        invoice: creditInvoice.id,
        tenant: creditInvoice.tenant,
        amount,
        reason,
      });
      setCreditInvoice(null);
      setAmount("");
      setReason("");
      setToast("Rent credit request submitted for review.");
      await loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function reviewCredit(creditId: string, decision: "approved" | "rejected") {
    try {
      await api.post(`/rent-credits/${creditId}/review/`, { decision });
      setToast(`Rent credit ${decision}.`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant Portal"
        description="Lease summaries, upcoming rent invoices, and rent credit requests."
      />

      {toast && (
        <div className="flex items-center gap-2 rounded-lg bg-success-bg px-4 py-2.5 text-sm text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading tenant portal..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <FileText className="h-4 w-4 text-primary" />
                  Active Leases
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-2xl font-bold">
                  {leases.filter((l) => l.status === "active").length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <ReceiptIndianRupee className="h-4 w-4 text-primary" />
                  Open Invoices
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-2xl font-bold">
                  {invoices.filter((i) => i.status !== "paid" && i.status !== "void").length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  Pending Credit Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-2xl font-bold text-accent">
                  {credits.filter((c) => c.status === "pending").length}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Rent Invoices</CardTitle>
            </CardHeader>
            {invoices.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No invoices found"
                  description="Invoices generated for leases will appear here."
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Amount Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-mono text-xs">{inv.invoice_number}</TableCell>
                      <TableCell>{inv.tenant_name ?? inv.tenant}</TableCell>
                      <TableCell>{formatDate(inv.due_date)}</TableCell>
                      <TableCell className="font-mono">
                        {formatCurrency(inv.amount_due, activeOrg?.currency)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={inv.status === "paid" ? "success" : "secondary"}>
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {inv.status !== "paid" && inv.status !== "void" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setCreditInvoice(inv);
                              setFormError(null);
                            }}
                          >
                            Request credit
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rent Credit Requests</CardTitle>
            </CardHeader>
            {credits.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No credit requests"
                  description="Submitted rent credit requests can be approved or rejected here."
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Review</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {credits.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs">
                        {c.invoice_number ?? c.invoice.slice(0, 8)}
                      </TableCell>
                      <TableCell>{c.tenant_name ?? c.tenant}</TableCell>
                      <TableCell className="font-mono">
                        {formatCurrency(c.amount, activeOrg?.currency)}
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-xs text-muted-foreground">
                        {c.reason}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            c.status === "approved"
                              ? "success"
                              : c.status === "rejected"
                                ? "destructive"
                                : "warning"
                          }
                        >
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="space-x-1 text-right">
                        {c.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => reviewCredit(c.id, "approved")}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reviewCredit(c.id, "rejected")}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      )}

      <Dialog open={Boolean(creditInvoice)} onOpenChange={(o) => !o && setCreditInvoice(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Request rent credit ({creditInvoice?.invoice_number})
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={submitCredit} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}
            <div className="space-y-1.5">
              <Label>Credit amount</Label>
              <Input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Reason</Label>
              <Textarea
                placeholder="Describe the repair expense or reason for credit..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setCreditInvoice(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit request
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
