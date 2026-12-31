import { render, screen } from "@testing-library/react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

describe("Tabs", () => {
  it("renders active tab trigger and corresponding panel", () => {
    render(
      <Tabs defaultValue="invoices">
        <TabsList>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>
        <TabsContent value="invoices">Invoice list</TabsContent>
        <TabsContent value="payments">Payment list</TabsContent>
      </Tabs>
    );

    expect(screen.getByRole("tab", { name: "Invoices" })).toHaveAttribute(
      "data-state",
      "active"
    );
    expect(screen.getByText("Invoice list")).toBeInTheDocument();
    expect(screen.queryByText("Payment list")).not.toBeInTheDocument();
  });
});
