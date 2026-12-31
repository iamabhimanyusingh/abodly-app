import Link from "next/link";

import { AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <AbodlyLogoAdaptive className="mb-8 h-8 w-auto" href="/" />
      <p className="font-mono text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/dashboard">
          <Button>Go to Dashboard</Button>
        </Link>
        <Link href="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}
