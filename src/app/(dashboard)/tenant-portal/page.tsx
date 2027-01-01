"use client";

import {
  CheckCircle2,
  CreditCard,
  FileText,
  Loader2,
  Plus,
  ReceiptIndianRupee,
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
import { Textarea } from "@/components/ui/textarea";
import { BILLING_LABELS, RAZORPAY_THEME_COLOR } from "@/constants/billing";
import { MAINTENANCE_CATEGORIES, MAINTENANCE_PRIORITIES } from "@/constants/maintenance";
import { api } from "@/lib/api";
import { loadRazorpayScript } from "@/lib/razorpay";
import {
  type CreateOrderResponse,
  type Invoice,
  type Lease,
  type MaintenanceCategory,
  type MaintenancePriority,
  type MaintenanceRequest,
  type MaintenanceTriageResult,
  type RentCredit,
  type UploadResult,
} from "@/lib/schemas";
import { extractErrorMessage, formatCurrency, formatDate } from "@/lib/utils";

export default function TenantPortalPage() {
  const { activeOrg } = useAuth();
  const [leases, setLeases] = useState<Lease[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [credits, setCredits] = useState<RentCredit[]>([]);
  const [tickets, setTickets] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [creditInvoice, setCreditInvoice] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Maintenance ticket modal state
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);
  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketDescription, setTicketDescription] = useState("");
  const [ticketCategory, setTicketCategory] = useState<MaintenanceCategory>("other");
  const [ticketPriority, setTicketPriority] = useState<MaintenancePriority>("medium");
  const [ticketImageUrl, setTicketImageUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [triaging, setTriaging] = useState(false);
  const [triagePreview, setTriagePreview] = useState<MaintenanceTriageResult | null>(null);
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [payingInvoiceId, setPayingInvoiceId] = useState<string | null>(null);
  const [orderSummary, setOrderSummary] = useState<CreateOrderResponse | null>(null);

  const activeLease = leases.find((lease) => lease.status === "active") ?? null;

  const loadData = useCallback(async () => {
    if (!activeOrg) return;
    setLoading(true);
    setError(null);
    try {
      const [leaseRows, invoiceRows, creditRows, ticketRows] = await Promise.all([
        api.get<Lease[]>("/leases/"),
        api.get<Invoice[]>("/invoices/"),
        api.get<RentCredit[]>("/rent-credits/"),
        api.get<MaintenanceRequest[]>("/maintenance-requests/"),
      ]);
      setLeases(leaseRows);
      setInvoices(invoiceRows);
      setCredits(creditRows);
      setTickets(ticketRows);
    } catch (fetchError) {
      setError(extractErrorMessage(fetchError));
    } finally {
      setLoading(false);
    }
  }, [activeOrg]);

  useEffect(() => {
    let isActive = true;
    (async () => {
      if (!activeOrg) return;
      try {
        const [leaseRows, invoiceRows, creditRows, ticketRows] = await Promise.all([
          api.get<Lease[]>("/leases/"),
          api.get<Invoice[]>("/invoices/"),
          api.get<RentCredit[]>("/rent-credits/"),
          api.get<MaintenanceRequest[]>("/maintenance-requests/"),
        ]);
        if (isActive) {
          setLeases(leaseRows);
          setInvoices(invoiceRows);
          setCredits(creditRows);
          setTickets(ticketRows);
          setError(null);
        }
      } catch (fetchError) {
        if (isActive) setError(extractErrorMessage(fetchError));
      } finally {
        if (isActive) setLoading(false);
      }
    })();
    return () => {
      isActive = false;
    };
  }, [activeOrg]);

  function openTicketDialog() {
    setTicketTitle("");
    setTicketDescription("");
    setTicketCategory("other");
    setTicketPriority("medium");
    setTicketImageUrl("");
    setTriagePreview(null);
    setTicketError(null);
    setTicketDialogOpen(true);
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    setUploadingPhoto(true);
    setTicketError(null);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("folder", "maintenance");
      const uploadResult = await api.upload<UploadResult>("/uploads/", formData);
      setTicketImageUrl(uploadResult.url);
    } catch (uploadError) {
      setTicketError(extractErrorMessage(uploadError));
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handlePreviewAiTriage() {
    if (!ticketTitle.trim() || !ticketDescription.trim()) {
      setTicketError("Enter both a title and description before previewing AI triage.");
      return;
    }
    setTriaging(true);
    setTicketError(null);
    try {
      const result = await api.post<MaintenanceTriageResult>(
        "/maintenance-requests/triage/",
        {
          title: ticketTitle.trim(),
          description: ticketDescription.trim(),
        }
      );
      setTriagePreview(result);
    } catch (triageError) {
      setTicketError(extractErrorMessage(triageError));
    } finally {
      setTriaging(false);
    }
  }

  function applyTriageSuggestion() {
    if (!triagePreview) return;
    setTicketCategory(triagePreview.category);
    setTicketPriority(triagePreview.priority);
  }

  async function submitTicket(event: FormEvent) {
    event.preventDefault();
    setSubmittingTicket(true);
    setTicketError(null);
    try {
      await api.post("/maintenance-requests/", {
        ...(activeLease ? { unit: activeLease.unit } : {}),
        title: ticketTitle.trim(),
        description: ticketDescription.trim(),
        category: ticketCategory,
        priority: ticketPriority,
        image_url: ticketImageUrl,
      });
      setTicketDialogOpen(false);
      setToast("Maintenance request submitted.");
      await loadData();
    } catch (submitError) {
      setTicketError(extractErrorMessage(submitError));
    } finally {
      setSubmittingTicket(false);
    }
  }

  async function handlePayViaRazorpay(targetInvoice: Invoice) {
    setPayingInvoiceId(targetInvoice.id);
    setError(null);
    try {
      const orderResponse = await api.post<CreateOrderResponse>(
        `/invoices/${targetInvoice.id}/create-order/`
      );
      const isScriptLoaded = await loadRazorpayScript();
      if (isScriptLoaded && window.Razorpay) {
        const razorpayCheckout = new window.Razorpay({
          key: orderResponse.key_id,
          amount: orderResponse.amount,
          currency: orderResponse.currency,
          name: activeOrg?.name ?? "Abodly",
          description: `Invoice ${orderResponse.invoice_number}`,
          order_id: orderResponse.order_id,
          handler: async () => {
            setToast("Payment captured!");
            await loadData();
          },
          theme: { color: RAZORPAY_THEME_COLOR },
        });
        razorpayCheckout.open();
      } else {
        setOrderSummary(orderResponse);
      }
      await loadData();
    } catch (paymentError) {
      setError(extractErrorMessage(paymentError));
    } finally {
      setPayingInvoiceId(null);
    }
  }

  async function submitCredit(event: FormEvent) {
    event.preventDefault();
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
    } catch (submitError) {
      setFormError(extractErrorMessage(submitError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant Portal"
        description="Lease summaries, upcoming rent invoices, maintenance requests, and rent credits."
        action={
          <Button onClick={openTicketDialog} disabled={!activeLease}>
            <Plus className="h-4 w-4" />
            Report an Issue
          </Button>
        }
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
          {/* Leases */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Active &amp; Recent Leases
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leases.length === 0 ? (
                <EmptyState
                  title="No leases found"
                  description="Your active lease agreements will appear here once linked by your property manager."
                />
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {leases.map((lease) => (
                    <div
                      key={lease.id}
                      className="rounded-lg border border-border bg-background p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold">Unit {lease.unit_number}</p>
                        <Badge variant={lease.status === "active" ? "success" : "secondary"}>
                          {lease.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(lease.start_date)} – {formatDate(lease.end_date)}
                      </p>
                      <p className="mt-2 font-mono text-sm font-semibold tabular-nums">
                        {formatCurrency(lease.monthly_rent, activeOrg?.currency)} / mo
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invoices */}
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ReceiptIndianRupee className="h-4 w-4 text-primary" />
                Rent Invoices
              </CardTitle>
            </CardHeader>
            {invoices.length === 0 ? (
              <CardContent>
                <EmptyState
                  title="No invoices yet"
                  description="Upcoming rent invoices will appear here."
                />
              </CardContent>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-mono font-medium">
                        {invoice.invoice_number}
                      </TableCell>
                      <TableCell>{invoice.unit_number}</TableCell>
                      <TableCell>{formatDate(invoice.due_date)}</TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {formatCurrency(invoice.amount_due, activeOrg?.currency)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            invoice.status === "paid"
                              ? "success"
                              : invoice.status === "overdue"
                                ? "destructive"
                                : "warning"
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="space-x-2 text-right">
                        {invoice.status !== "paid" && invoice.status !== "void" && (
                          <>
                            <Button
                              size="sm"
                              disabled={payingInvoiceId === invoice.id}
                              onClick={() => handlePayViaRazorpay(invoice)}
                            >
                              {payingInvoiceId === invoice.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CreditCard className="h-3.5 w-3.5" />
                              )}
                              {BILLING_LABELS.PAY_VIA_RAZORPAY}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setCreditInvoice(invoice);
                                setFormError(null);
                              }}
                            >
                              Request credit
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

          {/* Maintenance Requests */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-primary" />
                My Maintenance Requests
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={openTicketDialog}
                disabled={!activeLease}
              >
                <Plus className="h-3.5 w-3.5" />
                New Request
              </Button>
            </CardHeader>
            {tickets.length === 0 ? (
              <CardContent>
                <EmptyState
                  title="No maintenance requests"
                  description={
                    activeLease
                      ? "Report any repair issue in your unit and track its progress here."
                      : "An active lease is required to submit maintenance requests."
                  }
                />
              </CardContent>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="font-medium">{ticket.title}</TableCell>
                      <TableCell className="capitalize">
                        {ticket.category.replace("_", " ")}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            ticket.priority === "urgent" || ticket.priority === "high"
                              ? "destructive"
                              : ticket.priority === "medium"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {ticket.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            ticket.status === "resolved" || ticket.status === "closed"
                              ? "success"
                              : ticket.status === "in_progress"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {ticket.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(ticket.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>

          {/* Rent Credits */}
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Rent Credit Requests</CardTitle>
            </CardHeader>
            {credits.length === 0 ? (
              <CardContent>
                <EmptyState
                  title="No rent credit requests"
                  description="Submit a repair-related credit request from any unpaid invoice above."
                />
              </CardContent>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {credits.map((credit) => (
                    <TableRow key={credit.id}>
                      <TableCell className="font-mono font-medium">
                        {credit.invoice_number}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {formatCurrency(credit.amount, activeOrg?.currency)}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{credit.reason}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            credit.status === "approved"
                              ? "success"
                              : credit.status === "rejected"
                                ? "destructive"
                                : "warning"
                          }
                        >
                          {credit.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      )}

      {/* Report an Issue Modal */}
      <Dialog open={ticketDialogOpen} onOpenChange={setTicketDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report a Maintenance Issue</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitTicket} className="space-y-4">
            {ticketError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {ticketError}
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="tenant-ticket-title">Title</Label>
              <Input
                id="tenant-ticket-title"
                required
                placeholder="Enter a short summary of the issue"
                value={ticketTitle}
                onChange={(event) => setTicketTitle(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tenant-ticket-description">Description</Label>
              <Textarea
                id="tenant-ticket-description"
                required
                placeholder="Describe the issue and location in detail..."
                value={ticketDescription}
                onChange={(event) => setTicketDescription(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Photo upload (optional)</Label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted">
                  {uploadingPhoto ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  {uploadingPhoto ? "Uploading..." : "Upload photo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="sr-only"
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto}
                  />
                </label>
                {ticketImageUrl && (
                  <a
                    href={ticketImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View uploaded file
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 p-3">
              <div className="text-xs text-muted-foreground">
                Use AI to suggest a category and priority before submitting.
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePreviewAiTriage}
                disabled={triaging}
              >
                {triaging ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Preview AI Triage
              </Button>
            </div>

            {triagePreview && (
              <div className="space-y-2 rounded-lg border border-primary/30 bg-primary-container/30 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    AI Suggestion (advisory)
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={applyTriageSuggestion}
                  >
                    Apply suggestion
                  </Button>
                </div>
                <p className="text-muted-foreground">
                  Category:{" "}
                  <strong className="capitalize text-foreground">
                    {triagePreview.category.replace("_", " ")}
                  </strong>{" "}
                  · Priority:{" "}
                  <strong className="capitalize text-foreground">
                    {triagePreview.priority}
                  </strong>
                </p>
                {triagePreview.reasoning && (
                  <p className="text-muted-foreground">{triagePreview.reasoning}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tenant-ticket-category">Category</Label>
                <Select
                  id="tenant-ticket-category"
                  value={ticketCategory}
                  onChange={(event) =>
                    setTicketCategory(event.target.value as MaintenanceCategory)
                  }
                >
                  {MAINTENANCE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category.replace("_", " ")}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tenant-ticket-priority">Priority</Label>
                <Select
                  id="tenant-ticket-priority"
                  value={ticketPriority}
                  onChange={(event) =>
                    setTicketPriority(event.target.value as MaintenancePriority)
                  }
                >
                  {MAINTENANCE_PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setTicketDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submittingTicket || uploadingPhoto}>
                {submittingTicket && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit request
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Razorpay Order Fallback Modal */}
      <Dialog
        open={Boolean(orderSummary)}
        onOpenChange={(isOpen) => !isOpen && setOrderSummary(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{BILLING_LABELS.RAZORPAY_DIALOG_TITLE}</DialogTitle>
          </DialogHeader>
          {orderSummary && (
            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4 text-sm">
              <p>
                <span className="text-muted-foreground">Order ID:</span>{" "}
                <strong className="font-mono">{orderSummary.order_id}</strong>
              </p>
              <p>
                <span className="text-muted-foreground">Invoice:</span>{" "}
                <strong>{orderSummary.invoice_number}</strong>
              </p>
              <p>
                <span className="text-muted-foreground">Amount:</span>{" "}
                <strong className="font-mono">
                  {formatCurrency(orderSummary.amount / 100, orderSummary.currency)}
                </strong>
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Rent Credit Request Modal */}
      <Dialog
        open={Boolean(creditInvoice)}
        onOpenChange={(isOpen) => !isOpen && setCreditInvoice(null)}
      >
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
              <Label htmlFor="credit-amount">Credit amount</Label>
              <Input
                id="credit-amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="credit-reason">Reason</Label>
              <Textarea
                id="credit-reason"
                placeholder="Describe the repair expense or reason for credit..."
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreditInvoice(null)}
              >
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
