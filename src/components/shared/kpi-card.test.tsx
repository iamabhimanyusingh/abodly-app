import { render } from "@testing-library/react";

import { KpiCard } from "@/components/shared/kpi-card";

describe("KpiCard", () => {
  it("renders title, value, and subtitle", () => {
    const { getByText } = render(
      <KpiCard
        metricTitle="Occupancy Rate"
        metricValue="96.5%"
        metricSubtitle="124 occupied units"
      />
    );
    expect(getByText("Occupancy Rate")).toBeInTheDocument();
    expect(getByText("96.5%")).toBeInTheDocument();
    expect(getByText("124 occupied units")).toBeInTheDocument();
  });
});
