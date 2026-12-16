// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LedgerCard } from "@/components/features/landing/LedgerCard";

const entries = [
  { date: "12 Dec", items: "Rice, oil", amountPaise: 82000 },
  { date: "08 Dec", items: "Dal, tea", amountPaise: 43000 },
];

describe("LedgerCard", () => {
  it("shows the customer name", () => {
    render(<LedgerCard customerName="Ramesh Kumar" entries={entries} />);
    expect(screen.getByText("Ramesh Kumar")).toBeInTheDocument();
  });

  it("lists every bill in the order given", () => {
    render(<LedgerCard customerName="Ramesh Kumar" entries={entries} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("Rice, oil")).toBeInTheDocument();
    expect(within(rows[0]).getByText("₹820")).toBeInTheDocument();
  });

  it("shows the total due as the sum of the bills", () => {
    render(<LedgerCard customerName="Ramesh Kumar" entries={entries} />);
    expect(screen.getByText("₹1,250")).toBeInTheDocument();
  });
});
