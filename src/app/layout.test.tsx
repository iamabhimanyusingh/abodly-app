import { renderToStaticMarkup } from "react-dom/server";

jest.mock("next/font/google", () => ({
  Red_Hat_Display: () => ({ variable: "--font-red-hat-display" }),
  Commissioner: () => ({ variable: "--font-commissioner" }),
  Spline_Sans_Mono: () => ({ variable: "--font-spline-sans-mono" }),
}));

jest.mock("@/components/providers/theme-provider", () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="theme-provider">{children}</div>
  ),
}));

jest.mock("@/components/shared/toast-provider", () => ({
  ToastProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="toast-provider">{children}</div>
  ),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="auth-provider">{children}</div>
  ),
}));

import RootLayout, { metadata } from "@/app/layout";

describe("RootLayout", () => {
  it("exports expected application metadata", () => {
    expect(metadata.title).toBe(
      "Abodly — Property, Tenant & Maintenance Management"
    );
    expect(metadata.description).toContain("multi-tenant SaaS");
  });

  it("renders html shell with font variables and nested providers", () => {
    const renderedMarkup = renderToStaticMarkup(
      <RootLayout>
        <main>Page content</main>
      </RootLayout>
    );

    expect(renderedMarkup).toContain('lang="en"');
    expect(renderedMarkup).toContain("--font-red-hat-display");
    expect(renderedMarkup).toContain("--font-commissioner");
    expect(renderedMarkup).toContain("--font-spline-sans-mono");
    expect(renderedMarkup).toContain('data-testid="theme-provider"');
    expect(renderedMarkup).toContain('data-testid="toast-provider"');
    expect(renderedMarkup).toContain('data-testid="auth-provider"');
    expect(renderedMarkup).toContain("Page content");
  });
});
