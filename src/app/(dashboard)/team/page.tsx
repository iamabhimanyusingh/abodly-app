"use client";

import { Ban, Check, Copy, Loader2, UserPlus } from "lucide-react";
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
import { type OrgMemberDetail, type StaffInvite } from "@/lib/schemas";
import { extractErrorMessage, formatDate } from "@/lib/utils";

export default function TeamPage() {
  const { activeOrg } = useAuth();
  const [members, setMembers] = useState<OrgMemberDetail[]>([]);
  const [invites, setInvites] = useState<StaffInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffInvite["role"]>("staff");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!activeOrg) return;
    setLoading(true);
    setError(null);
    try {
      const [m, i] = await Promise.all([
        api.get<OrgMemberDetail[]>("/auth/members/"),
        api.get<StaffInvite[]>("/auth/invites/"),
      ]);
      setMembers(m.filter((member) => member.role !== "tenant"));
      setInvites(i.filter((invite) => invite.role !== "tenant"));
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
        const [m, i] = await Promise.all([
          api.get<OrgMemberDetail[]>("/auth/members/"),
          api.get<StaffInvite[]>("/auth/invites/"),
        ]);
        if (active) {
          setMembers(m.filter((member) => member.role !== "tenant"));
          setInvites(i.filter((invite) => invite.role !== "tenant"));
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

  async function handleInvite(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await api.post("/auth/invites/", { email, role });
      setOpen(false);
      setEmail("");
      setRole("staff");
      await loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleRevoke(inviteId: string) {
    try {
      await api.post(`/auth/invites/${inviteId}/revoke/`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }

  async function copyInviteLink(invite: StaffInvite) {
    const url = `${window.location.origin}/accept-invite?token=${invite.token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(invite.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team & Roles"
        description="Manage workspace members and staff invitations."
        action={
          <Button onClick={() => { setFormError(null); setOpen(true); }}>
            <UserPlus className="h-4 w-4" />
            Invite member
          </Button>
        }
      />

      {loading ? (
        <LoadingState label="Loading team members..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <Tabs defaultValue="members">
          <TabsList>
            <TabsTrigger value="members">Members ({members.length})</TabsTrigger>
            <TabsTrigger value="invites">Invites ({invites.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="members">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.user_full_name}</TableCell>
                      <TableCell>{m.user_email}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {m.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={m.is_active ? "success" : "secondary"}>
                          {m.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(m.joined_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="invites">
            {invites.length === 0 ? (
              <EmptyState
                title="No invitations sent"
                description="Invite property admins, staff, or tenants to join this organization."
                action={<Button onClick={() => setOpen(true)}>Invite member</Button>}
              />
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invites.map((inv) => (
                      <TableRow key={inv.id}>
                        <TableCell className="font-medium">{inv.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">
                            {inv.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              inv.status === "accepted"
                                ? "success"
                                : inv.status === "pending"
                                  ? "warning"
                                  : "secondary"
                            }
                          >
                            {inv.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(inv.expires_at)}</TableCell>
                        <TableCell className="space-x-1 text-right">
                          {inv.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copyInviteLink(inv)}
                              >
                                {copiedId === inv.id ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                {copiedId === inv.id ? "Copied" : "Copy link"}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleRevoke(inv.id)}
                              >
                                <Ban className="h-3.5 w-3.5" />
                                Revoke
                              </Button>
                            </>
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite team member</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInvite} className="space-y-4">
            {formError && (
              <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                {formError}
              </p>
            )}
            <div className="space-y-1.5">
              <Label>Email address</Label>
              <Input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffInvite["role"])}
              >
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Send invite
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
