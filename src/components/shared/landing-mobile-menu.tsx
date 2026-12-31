"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

export function LandingMobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-2 md:hidden">
        <ThemeToggle />
        <button
          type="button"
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-16 z-40 border-b border-border bg-card px-6 py-4 shadow-md md:hidden">
          <nav className="flex flex-col gap-2">
            <a
              href="#features"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2 text-sm font-semibold hover:bg-muted"
            >
              Features
            </a>
            <a
              href="#use-cases"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2 text-sm font-semibold hover:bg-muted"
            >
              Use Cases
            </a>
            <a
              href="#faqs"
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2 text-sm font-semibold hover:bg-muted"
            >
              FAQs
            </a>
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              <Link href="/login" onClick={() => setOpen(false)}>
                <Button variant="outline" className="w-full">
                  Log In
                </Button>
              </Link>
              <Link href="/register" onClick={() => setOpen(false)}>
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
