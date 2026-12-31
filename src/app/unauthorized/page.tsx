import { ShieldAlert } from "lucide-react";
import Link from "next/link";

import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <AbodlyLogoAdaptive className="mb-8 h-8 w-auto" href="/" />
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-error-bg text-error">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <p className="font-mono text-sm font-semibold text-error">403</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        Access restricted
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You don&apos;t have permission to view this resource in the active
        organization. Switch organizations or contact your workspace owner.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/dashboard">
          <Button>Return to Dashboard</Button>
        </Link>
        <Link href="/login">
          <Button variant="outline">Sign in again</Button>
        </Link>
      </div>
    </div>
  );
}
