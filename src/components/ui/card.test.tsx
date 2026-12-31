import { render, screen } from "@testing-library/react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

describe("Card", () => {
  it("renders full card composition", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>Monthly portfolio metrics</CardDescription>
        </CardHeader>
        <CardContent>Total units: 24</CardContent>
        <CardFooter>Updated today</CardFooter>
      </Card>
    );

    expect(screen.getByRole("heading", { name: "Summary" })).toBeInTheDocument();
    expect(screen.getByText("Monthly portfolio metrics")).toBeInTheDocument();
    expect(screen.getByText("Total units: 24")).toBeInTheDocument();
    expect(screen.getByText("Updated today")).toBeInTheDocument();
  });
});
