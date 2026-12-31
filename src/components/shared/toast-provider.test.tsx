import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ToastProvider, useToast } from "@/components/shared/toast-provider";

function ToastTrigger() {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      onClick={() => showToast("Invoice created!", "success")}
    >
      Trigger toast
    </button>
  );
}

describe("ToastProvider", () => {
  it("displays and dismisses a toast notification", async () => {
    const user = userEvent.setup();
    const { getByRole, getByText, queryByText } = render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    );

    await user.click(getByRole("button", { name: "Trigger toast" }));
    expect(getByText("Invoice created!")).toBeInTheDocument();

    await user.click(getByRole("button", { name: "Dismiss notification" }));
    expect(queryByText("Invoice created!")).not.toBeInTheDocument();
  });
});
