import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/shared/page-states";

describe("page-states components", () => {
  it("renders PageHeader title and description", () => {
    const { getByText } = render(
      <PageHeader title="Properties" description="Manage buildings" />
    );
    expect(getByText("Properties")).toBeInTheDocument();
    expect(getByText("Manage buildings")).toBeInTheDocument();
  });

  it("renders LoadingState label", () => {
    const { getByText } = render(<LoadingState label="Fetching data..." />);
    expect(getByText("Fetching data...")).toBeInTheDocument();
  });

  it("renders EmptyState title and description", () => {
    const { getByText } = render(
      <EmptyState title="No items" description="Create your first item." />
    );
    expect(getByText("No items")).toBeInTheDocument();
    expect(getByText("Create your first item.")).toBeInTheDocument();
  });

  it("triggers onRetry in ErrorState", async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    const { getByRole } = render(
      <ErrorState message="Network failure" onRetry={onRetry} />
    );
    await user.click(getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
