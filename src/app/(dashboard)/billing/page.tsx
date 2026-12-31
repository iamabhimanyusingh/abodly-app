"use client";

import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Plus,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { FormField } from "@/components/shared/form-field";
import { KpiCard } from "@/components/shared/kpi-card";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/shared/page-states";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast-provider";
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
import {
  BILLING_LABELS,
  INITIAL_INVOICE_FORM,
  RAZORPAY_CHECKOUT_SCRIPT_URL,
  RAZORPAY_THEME_COLOR,
} from "@/constants/billing";
import { COMMON_LABELS } from "@/constants/common";
import { api } from "@/lib/api";
import {
  type CreateOrderResponse,
  type Invoice,
  type Lease,
  type Payment,
  type RentCredit,
} from "@/lib/schemas";
import { extractErrorMessage, formatCurrency, formatDate } from "@/lib/utils";

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolveScript) => {
    if (typeof window === "undefined") return resolveScript(false);
    if (window.Razorpay) return resolveScript(true);
    const scriptElement = document.createElement("script");
    scriptElement.src = RAZORPAY_CHECKOUT_SCRIPT_URL;
    scriptElement.async = true;
    scriptElement.onload = () => resolveScript(true);
    scriptElement.onerror = () => resolveScript(false);
    document.body.appendChild(scriptElement);
  });
}

export default function BillingPage() {
  const { activeOrg } = useAuth();
  const { showToast } = useToast();

  const [invoiceList, setInvoiceList] = useState<Invoice[]>([]);
  const [paymentList, setPaymentList] = useState<Payment[]>([]);
  const [creditList, setCreditList] = useState<RentCredit[]>([]);
  const [leaseList, setLeaseList] = useState<Lease[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [payingInvoiceId, setPayingInvoiceId] = useState<string | null>(null);
  const [orderSummary, setOrderSummary] = useState<CreateOrderResponse | null>(null);
  const [invoiceForm, setInvoiceForm] = useState(INITIAL_INVOICE_FORM);

  const loadBillingData = useCallback(async () => {
    if (!activeOrg) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const [invoicesData, paymentsData, creditsData, leasesData] = await Promise.all([
        api.get<Invoice[]>("/invoices/"),
        api.get<Payment[]>("/payments/"),
        api.get<RentCredit[]>("/rent-credits/"),
        api.get<Lease[]>("/leases/"),
      ]);
      setInvoiceList(invoicesData);
      setPaymentList(paymentsData);
      setCreditList(creditsData);
      setLeaseList(leasesData);
    } catch (fetchError) {
      setLoadError(extractErrorMessage(fetchError));
    } finally {
      setIsLoading(false);
    }
  }, [activeOrg]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      if (!activeOrg) return;
      try {
        const [invoicesData, paymentsData, creditsData, leasesData] = await Promise.all([
          api.get<Invoice[]>("/invoices/"),
          api.get<Payment[]>("/payments/"),
          api.get<RentCredit[]>("/rent-credits/"),
          api.get<Lease[]>("/leases/"),
        ]);
        if (isMounted) {
          setInvoiceList(invoicesData);
          setPaymentList(paymentsData);
          setCreditList(creditsData);
          setLeaseList(leasesData);
          setLoadError(null);
        }
      } catch (fetchError) {
        if (isMounted) setLoadError(extractErrorMessage(fetchError));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [activeOrg]);

  function openCreateDialog() {
    const firstLease = leaseList[0];
    setInvoiceForm({
      ...INITIAL_INVOICE_FORM,
      lease: firstLease?.id ?? "",
      tenant: firstLease?.tenant ?? "",
      invoice_number: `INV-2027-${String(invoiceList.length + 1).padStart(4, "0")}`,
      amount_due: firstLease ? String(firstLease.monthly_rent) : "",
    });
    setFormError(null);
    setIsCreateOpen(true);
  }

  async function handleCreateInvoice(submitEvent: FormEvent) {
    submitEvent.preventDefault();
    setIsSaving(true);
    setFormError(null);
    try {
      await api.post("/invoices/", { ...invoiceForm, status: "unpaid" });
      setIsCreateOpen(false);
      showToast("Invoice created successfully.", "success");
      await loadBillingData();
    } catch (submitError) {
      setFormError(extractErrorMessage(submitError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePayViaRazorpay(targetInvoice: Invoice) {
    setPayingInvoiceId(targetInvoice.id);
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
            showToast("Payment captured!", "success");
            await loadBillingData();
          },
          theme: { color: RAZORPAY_THEME_COLOR },
        });
        razorpayCheckout.open();
      } else {
        setOrderSummary(orderResponse);
      }
      await loadBillingData();
    } catch (paymentError) {
      showToast(extractErrorMessage(paymentError), "error");
    } finally {
      setPayingInvoiceId(null);
    }
  }

  async function handleReviewCredit(
    creditId: string,
    reviewDecision: "approved" | "rejected"
  ) {
    try {
      await api.post(`/rent-credits/${creditId}/review/`, {
        decision: reviewDecision,
      });
      showToast(`Rent credit ${reviewDecision}.`, "success");
      await loadBillingData();
    } catch (reviewError) {
      showToast(extractErrorMessage(reviewError), "error");
    }
  }

  const billableInvoices = invoiceList.filter(
    (invoiceRecord) =>
      invoiceRecord.status !== "void" && invoiceRecord.status !== "draft"
  );
  const totalInvoiced = billableInvoices.reduce(
    (runningTotal, invoiceRecord) =>
      runningTotal + Number(invoiceRecord.amount_due || 0),
    0
  );
  const totalCollected = billableInvoices.reduce(
    (runningTotal, invoiceRecord) =>
      runningTotal + Number(invoiceRecord.amount_paid || 0),
    0
  );
  const totalPending = Math.max(0, totalInvoiced - totalCollected);
  const overdueCount = invoiceList.filter(
    (invoiceRecord) => invoiceRecord.status === "overdue"
  ).length;
  const approvedCreditsTotal = creditList
    .filter((creditRecord) => creditRecord.status === "approved")
    .reduce(
      (runningTotal, creditRecord) =>
        runningTotal + Number(creditRecord.amount || 0),
      0
    );
  const pendingCreditsCount = creditList.filter(
    (creditRecord) => creditRecord.status === "pending"
  ).length;
  const settledPercent =
    totalInvoiced > 0
      ? `${((totalCollected / totalInvoiced) * 100).toFixed(1)}%`
      : "0%";

  return (
    <div className="space-y-6">
      <PageHeader
        title={BILLING_LABELS.PAGE_TITLE}
        description={BILLING_LABELS.PAGE_DESCRIPTION}
        action={
          <Button onClick={openCreateDialog} disabled={leaseList.length === 0}>
            <Plus className="h-4 w-4" />
            {BILLING_LABELS.CREATE_INVOICE}
          </Button>
        }
      />

      {!isLoading && !loadError && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            metricTitle={BILLING_LABELS.COLLECTED}
            metricValue={formatCurrency(totalCollected, activeOrg?.currency)}
            metricSubtitle="Razorpay UPI & Cards synced"
            headerBadge={
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-xs font-semibold text-[#14532D] dark:text-[#BBF7D0]">
                {settledPercent} settled
              </span>
            }
          />
          <KpiCard
            metricTitle={BILLING_LABELS.PENDING_OVERDUE}
            metricValue={formatCurrency(totalPending, activeOrg?.currency)}
            metricSubtitle={`${overdueCount} overdue invoices`}
            headerBadge={
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-error-bg text-error">
                <ReceiptText className="h-4 w-4" />
              </span>
            }
          />
          <KpiCard
            metricTitle={BILLING_LABELS.CAPTURED_PAYMENTS}
            metricValue={
              paymentList.filter(
                (paymentRecord) => paymentRecord.status === "captured"
              ).length
            }
            metricSubtitle={`${paymentList.length} total records`}
            headerBadge={
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-container text-primary">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            }
          />
          <KpiCard
            metricTitle={BILLING_LABELS.APPROVED_CREDITS}
            metricValue={formatCurrency(approvedCreditsTotal, activeOrg?.currency)}
            metricSubtitle={`${pendingCreditsCount} pending review`}
            headerBadge={
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-container text-primary">
                <Wallet className="h-4 w-4" />
              </span>
            }
          />
        </section>
      )}

      {isLoading ? (
        <LoadingState label={BILLING_LABELS.LOADING} />
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={loadBillingData} />
      ) : (
        <Tabs defaultValue="invoices">
          <TabsList>
            <TabsTrigger value="invoices">
              Invoices ({invoiceList.length})
            </TabsTrigger>
            <TabsTrigger value="payments">
              Payments ({paymentList.length})
            </TabsTrigger>
            <TabsTrigger value="credits">
              Rent Credits ({creditList.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invoices">
            {invoiceList.length === 0 ? (
              <EmptyState
                title={BILLING_LABELS.EMPTY_INVOICES_TITLE}
                description={BILLING_LABELS.EMPTY_INVOICES_DESC}
                action={
                  leaseList.length > 0 ? (
                    <Button onClick={openCreateDialog}>
                      {BILLING_LABELS.CREATE_INVOICE}
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Tenant / Unit</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Amount Due</TableHead>
                      <TableHead>Paid</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoiceList.map((invoiceRecord) => {
                      const canPayOnline =
                        invoiceRecord.status !== "paid" &&
                        invoiceRecord.status !== "void" &&
                        Number(invoiceRecord.amount_due) -
                          Number(invoiceRecord.amount_paid) >
                          0;
                      return (
                        <TableRow key={invoiceRecord.id}>
                          <TableCell className="font-mono text-xs font-medium">
                            {invoiceRecord.invoice_number}
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">
                              {invoiceRecord.tenant_name ?? invoiceRecord.tenant}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Unit {invoiceRecord.unit_number ?? COMMON_LABELS.EMPTY_DASH}
                            </p>
                          </TableCell>
                          <TableCell>{formatDate(invoiceRecord.due_date)}</TableCell>
                          <TableCell className="font-mono tabular-nums">
                            {formatCurrency(invoiceRecord.amount_due, activeOrg?.currency)}
                          </TableCell>
                          <TableCell className="font-mono tabular-nums">
                            {formatCurrency(invoiceRecord.amount_paid, activeOrg?.currency)}
                          </TableCell>
                          <TableCell>
                            <StatusBadge statusValue={invoiceRecord.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            {canPayOnline ? (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={payingInvoiceId === invoiceRecord.id}
                                onClick={() => handlePayViaRazorpay(invoiceRecord)}
                              >
                                {payingInvoiceId === invoiceRecord.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <CreditCard className="h-3.5 w-3.5" />
                                )}
                                {BILLING_LABELS.PAY_VIA_RAZORPAY}
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {COMMON_LABELS.EMPTY_DASH}
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="payments">
            {paymentList.length === 0 ? (
              <EmptyState
                title={BILLING_LABELS.EMPTY_PAYMENTS_TITLE}
                description={BILLING_LABELS.EMPTY_PAYMENTS_DESC}
              />
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Payment ID</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Paid At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paymentList.map((paymentRecord) => (
                      <TableRow key={paymentRecord.id}>
                        <TableCell className="font-mono text-xs">
                          {paymentRecord.razorpay_payment_id ||
                            paymentRecord.id.slice(0, 8)}
                        </TableCell>
                        <TableCell className="capitalize">
                          {paymentRecord.method.replace(/_/g, " ")}
                        </TableCell>
                        <TableCell className="font-mono tabular-nums">
                          {formatCurrency(paymentRecord.amount, activeOrg?.currency)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge statusValue={paymentRecord.status} />
                        </TableCell>
                        <TableCell>{formatDate(paymentRecord.paid_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="credits">
            {creditList.length === 0 ? (
              <EmptyState
                title={BILLING_LABELS.EMPTY_CREDITS_TITLE}
                description={BILLING_LABELS.EMPTY_CREDITS_DESC}
              />
            ) : (
              <Card>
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
                    {creditList.map((creditRecord) => (
                      <TableRow key={creditRecord.id}>
                        <TableCell className="font-mono text-xs">
                          {creditRecord.invoice_number ??
                            creditRecord.invoice.slice(0, 8)}
                        </TableCell>
                        <TableCell>
                          {creditRecord.tenant_name ?? creditRecord.tenant}
                        </TableCell>
                        <TableCell className="font-mono tabular-nums">
                          {formatCurrency(creditRecord.amount, activeOrg?.currency)}
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-xs text-muted-foreground">
                          {creditRecord.reason}
                        </TableCell>
                        <TableCell>
                          <StatusBadge statusValue={creditRecord.status} />
                        </TableCell>
                        <TableCell className="space-x-1 text-right">
                          {creditRecord.status === "pending" ? (
                            <>
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleReviewCredit(creditRecord.id, "approved")
                                }
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleReviewCredit(creditRecord.id, "rejected")
                                }
                              >
                                Reject
                              </Button>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              {COMMON_LABELS.EMPTY_DASH}
                            </span>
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

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{BILLING_LABELS.CREATE_INVOICE}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateInvoice} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}
            <FormField fieldLabel="Lease" htmlFor="invoice-lease">
              <Select
                id="invoice-lease"
                value={invoiceForm.lease}
                onChange={(changeEvent) => {
                  const selectedLease = leaseList.find(
                    (leaseRecord) => leaseRecord.id === changeEvent.target.value
                  );
                  setInvoiceForm({
                    ...invoiceForm,
                    lease: changeEvent.target.value,
                    tenant: selectedLease?.tenant ?? "",
                    amount_due: selectedLease
                      ? String(selectedLease.monthly_rent)
                      : invoiceForm.amount_due,
                  });
                }}
                required
              >
                {leaseList.map((leaseRecord) => (
                  <option key={leaseRecord.id} value={leaseRecord.id}>
                    {leaseRecord.tenant_name ?? leaseRecord.tenant} — Unit{" "}
                    {leaseRecord.unit_number ?? leaseRecord.unit}
                  </option>
                ))}
              </Select>
            </FormField>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField fieldLabel="Invoice number" htmlFor="invoice-number">
                <Input
                  id="invoice-number"
                  value={invoiceForm.invoice_number}
                  onChange={(changeEvent) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      invoice_number: changeEvent.target.value,
                    })
                  }
                  required
                />
              </FormField>
              <FormField fieldLabel="Amount due" htmlFor="invoice-amount">
                <Input
                  id="invoice-amount"
                  type="number"
                  step="0.01"
                  value={invoiceForm.amount_due}
                  onChange={(changeEvent) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      amount_due: changeEvent.target.value,
                    })
                  }
                  required
                />
              </FormField>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <FormField fieldLabel="Period start" htmlFor="period-start">
                <Input
                  id="period-start"
                  type="date"
                  value={invoiceForm.billing_period_start}
                  onChange={(changeEvent) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      billing_period_start: changeEvent.target.value,
                    })
                  }
                  required
                />
              </FormField>
              <FormField fieldLabel="Period end" htmlFor="period-end">
                <Input
                  id="period-end"
                  type="date"
                  value={invoiceForm.billing_period_end}
                  onChange={(changeEvent) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      billing_period_end: changeEvent.target.value,
                    })
                  }
                  required
                />
              </FormField>
              <FormField fieldLabel="Due date" htmlFor="due-date">
                <Input
                  id="due-date"
                  type="date"
                  value={invoiceForm.due_date}
                  onChange={(changeEvent) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      due_date: changeEvent.target.value,
                    })
                  }
                  required
                />
              </FormField>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateOpen(false)}
              >
                {COMMON_LABELS.CANCEL}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {BILLING_LABELS.CREATE_INVOICE}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(orderSummary)}
        onOpenChange={(isOpen) => !isOpen && setOrderSummary(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{BILLING_LABELS.RAZORPAY_DIALOG_TITLE}</DialogTitle>
            <DialogDescription>
              {BILLING_LABELS.RAZORPAY_DIALOG_DESC}
            </DialogDescription>
          </DialogHeader>
          {orderSummary && (
            <div className="space-y-2 rounded-lg border bg-muted/40 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Invoice</span>
                <span className="font-mono">{orderSummary.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order ID</span>
                <span className="font-mono">{orderSummary.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-mono font-semibold">
                  {formatCurrency(orderSummary.amount / 100, orderSummary.currency)}
                </span>
              </div>
            </div>
          )}
          <div className="flex justify-end">
            <Button onClick={() => setOrderSummary(null)}>
              {COMMON_LABELS.DONE}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
