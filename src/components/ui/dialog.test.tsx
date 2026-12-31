import { fireEvent, render, screen } from "@testing-library/react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

describe("Dialog", () => {
  it("opens and closes dialog content via trigger and close button", () => {
    render(
      <Dialog>
        <DialogTrigger>Open modal</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
            <DialogDescription>Update property details below.</DialogDescription>
          </DialogHeader>
          <DialogClose>Cancel</DialogClose>
        </DialogContent>
      </Dialog>
    );

    expect(screen.queryByText("Edit Property")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open modal" }));
    expect(screen.getByText("Edit Property")).toBeInTheDocument();
    expect(screen.getByText("Update property details below.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByText("Edit Property")).not.toBeInTheDocument();
  });
});
