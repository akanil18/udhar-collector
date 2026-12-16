// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Input } from "@/components/ui/Input";

describe("Input", () => {
  it("is reachable by its label", async () => {
    render(<Input label="Mobile number" name="mobile" />);
    const field = screen.getByLabelText("Mobile number");
    await userEvent.type(field, "9876543210");
    expect(field).toHaveValue("9876543210");
  });

  it("shows an error and marks the field invalid", () => {
    render(<Input label="Name" name="name" error="Enter a name" />);
    expect(screen.getByLabelText("Name")).toBeInvalid();
    expect(screen.getByText("Enter a name")).toBeInTheDocument();
  });

  it("is not invalid without an error", () => {
    render(<Input label="Name" name="name" />);
    expect(screen.getByLabelText("Name")).toBeValid();
  });
});
