// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";

describe("Button", () => {
  it("calls onClick when pressed", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not fire when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("gives every variant its own style", () => {
    render(
      <>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="inverse">Inverse</Button>
      </>,
    );
    const classes = ["Primary", "Secondary", "Inverse"].map(
      (name) => screen.getByText(name).className,
    );
    expect(new Set(classes).size).toBe(3);
  });
});

describe("ButtonLink", () => {
  it("renders a link to the given path", () => {
    render(<ButtonLink href="/signup">Start your ledger</ButtonLink>);
    expect(
      screen.getByRole("link", { name: "Start your ledger" }),
    ).toHaveAttribute("href", "/signup");
  });
});
