"use client";

import {
  Building2,
  ChevronsUpDown,
  CreditCard,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  Video,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { type ReactNode, Suspense, useEffect, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { AbodlyLogo } from "@/components/shared/abodly-logo";
import { LoadingState } from "@/components/shared/page-states";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type OrganizationMember } from "@/lib/schemas";
import { cn } from "@/lib/utils";

type OrgRole = OrganizationMember["role"];

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: readonly OrgRole[];
  showBadge?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, roles: ["owner", "admin", "staff"] },
  { href: "/properties", label: "Properties & Units", icon: Building2, roles: ["owner", "admin", "staff"] },
  { href: "/tenants", label: "Tenants", icon: Users, roles: ["owner", "admin", "staff"] },
  { href: "/leases", label: "Leases", icon: FileText, roles: ["owner", "admin", "staff"] },
  { href: "/maintenance", label: "Maintenance", icon: Video, showBadge: true, roles: ["owner", "admin", "staff"] },
  { href: "/billing", label: "Rent & Ledger", icon: CreditCard, roles: ["owner", "admin"] },
  { href: "/vendors", label: "Vendors", icon: Wrench, roles: ["owner", "admin", "staff"] },
  { href: "/team", label: "Team & Roles", icon: ShieldCheck, roles: ["owner", "admin"] },
  { href: "/tenant-portal", label: "Tenant Portal", icon: Home, roles: ["tenant"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["owner", "admin", "staff", "tenant"] },
];

function DashboardLayoutContent({ children }: { children: ReactNode }) {
  const { user, activeOrg, activeRole, memberships, isLoading, logout, switchOrg } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNavItems = activeRole
    ? NAV_ITEMS.filter((item) => item.roles.includes(activeRole))
    : [];
  const matchedNavItem = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  const isMissingMembership = !isLoading && Boolean(user) && activeRole === null;
  const isRouteUnauthorized = Boolean(
    activeRole && matchedNavItem && !matchedNavItem.roles.includes(activeRole)
  );
  const shouldRedirectTenantHome = activeRole === "tenant" && pathname === "/dashboard";
  const shouldRedirectStaffFromTenantPortal =
    Boolean(activeRole && activeRole !== "tenant") &&
    (pathname === "/tenant-portal" || pathname.startsWith("/tenant-portal/"));
  const showOrgSwitcher = !(activeRole === "tenant" && memberships.length <= 1);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
      return;
    }
    if (!isLoading && shouldRedirectTenantHome) {
      router.replace("/tenant-portal");
      return;
    }
    if (!isLoading && shouldRedirectStaffFromTenantPortal) {
      router.replace("/dashboard");
      return;
    }
    if (isMissingMembership || (!isLoading && isRouteUnauthorized)) {
      router.replace("/unauthorized");
    }
  }, [
    isLoading,
    user,
    isMissingMembership,
    shouldRedirectTenantHome,
    shouldRedirectStaffFromTenantPortal,
    isRouteUnauthorized,
    router,
  ]);

  if (isLoading || !user || shouldRedirectTenantHome || shouldRedirectStaffFromTenantPortal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingState label="Loading workspace..." />
      </div>
    );
  }

  if (isMissingMembership || isRouteUnauthorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-background p-6 text-center">
        <ShieldCheck className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm font-medium">Access restricted</p>
        <p className="text-xs text-muted-foreground">Redirecting you to an authorized page...</p>
      </div>
    );
  }

  const initials = (user.full_name || user.email)
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentNav = visibleNavItems.find((item) => pathname.startsWith(item.href));

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-dark/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Fixed Midnight Ink Sidebar (#0B1120) */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-white/10 bg-slate-dark text-white transition-transform duration-200 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col gap-4 overflow-y-auto p-4">
          {/* Brand Logo */}
          <div className="flex items-center justify-between px-2 pt-1">
            <AbodlyLogo variant="dark" href="/dashboard" className="h-8 w-auto" />
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Organization Switcher */}
          {showOrgSwitcher && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2.5 text-left transition-colors hover:bg-slate-800"
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="truncate text-[13px] font-medium text-white">
                      {activeOrg?.name ?? "Select Organization"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="rounded bg-blue-900 px-1.5 py-0.5 text-[11px] font-semibold capitalize leading-none text-blue-100">
                        {activeRole ?? "member"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {activeOrg?.currency ?? "INR"}
                      </span>
                    </span>
                  </div>
                  <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Organizations</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {memberships.map((m) => (
                  <DropdownMenuItem
                    key={m.id}
                    onClick={() => switchOrg(m.organization.id)}
                    className={cn(
                      m.organization.id === activeOrg?.id && "font-semibold"
                    )}
                  >
                    <span className="truncate">{m.organization.name}</span>
                    <span className="ml-auto text-xs capitalize text-muted-foreground">
                      {m.role}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Navigation */}
          <nav aria-label="Dashboard navigation" className="flex flex-col gap-1 pt-1">
            {visibleNavItems.map(({ href, label, icon: Icon, showBadge }) => {
              const isActive =
                pathname === href ||
                (href !== "/dashboard" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-primary text-white shadow-sm"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </span>
                  {showBadge && (
                    <span className="rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Pinned User Card */}
        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-white">
                  {user.full_name}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Sign out"
              onClick={logout}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-tight">
                {currentNav?.label ?? "Abodly"}
              </span>
              <span className="hidden rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-semibold text-on-primary-container sm:inline-block">
                {activeOrg?.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label="Toggle theme"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <LoadingState label="Loading workspace..." />
        </div>
      }
    >
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
