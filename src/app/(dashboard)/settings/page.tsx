"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { type FormEvent, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { PageHeader } from "@/components/shared/page-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";

export default function SettingsPage() {
  const { user, activeOrg, refreshUser } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [savingUser, setSavingUser] = useState(false);
  const [userMsg, setUserMsg] = useState<string | null>(null);
  const [userErr, setUserErr] = useState<string | null>(null);

  const [orgName, setOrgName] = useState(activeOrg?.name ?? "");
  const [currency, setCurrency] = useState(activeOrg?.currency ?? "INR");
  const [timezone, setTimezone] = useState(activeOrg?.timezone ?? "Asia/Kolkata");
  const [savingOrg, setSavingOrg] = useState(false);
  const [orgMsg, setOrgMsg] = useState<string | null>(null);
  const [orgErr, setOrgErr] = useState<string | null>(null);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setSavingUser(true);
    setUserMsg(null);
    setUserErr(null);
    try {
      await api.patch("/auth/me/", { full_name: fullName, phone }, { skipOrg: true });
      await refreshUser();
      setUserMsg("Profile updated.");
    } catch (err) {
      setUserErr(extractErrorMessage(err));
    } finally {
      setSavingUser(false);
    }
  }

  async function saveOrg(e: FormEvent) {
    e.preventDefault();
    setSavingOrg(true);
    setOrgMsg(null);
    setOrgErr(null);
    try {
      await api.patch("/auth/organization/", { name: orgName, currency, timezone });
      await refreshUser();
      setOrgMsg("Organization settings updated.");
    } catch (err) {
      setOrgErr(extractErrorMessage(err));
    } finally {
      setSavingOrg(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile and active organization preferences."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Your Profile</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              {userErr && (
                <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                  {userErr}
                </p>
              )}
              {userMsg && (
                <p className="inline-flex items-center gap-1.5 rounded-md bg-success-bg px-3 py-2 text-sm text-emerald-900 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                  {userMsg}
                </p>
              )}
              <div className="space-y-1.5">
                <Label>Full name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <Button type="submit" disabled={savingUser}>
                {savingUser && <Loader2 className="h-4 w-4 animate-spin" />}
                Save profile
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Organization Settings</CardTitle>
            <CardDescription>Slug: {activeOrg?.slug}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveOrg} className="space-y-4">
              {orgErr && (
                <p className="rounded-md bg-error-bg px-3 py-2 text-sm text-error">
                  {orgErr}
                </p>
              )}
              {orgMsg && (
                <p className="inline-flex items-center gap-1.5 rounded-md bg-success-bg px-3 py-2 text-sm text-emerald-900 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                  {orgMsg}
                </p>
              )}
              <div className="space-y-1.5">
                <Label>Organization name</Label>
                <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} required />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Currency</Label>
                  <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Timezone</Label>
                  <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} />
                </div>
              </div>
              <Button type="submit" disabled={savingOrg}>
                {savingOrg && <Loader2 className="h-4 w-4 animate-spin" />}
                Save organization
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
