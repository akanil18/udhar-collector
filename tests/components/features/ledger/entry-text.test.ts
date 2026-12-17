import { describe, expect, it } from "vitest";
import { entryDetails } from "@/components/features/ledger/entry-text";
import { previewLineTotal } from "@/components/features/ledger/line-total";
import type { LedgerEntry } from "@/domain/ledger/LedgerEntry";

const base: LedgerEntry = {
  id: "e1",
  businessId: "shop",
  customerId: "c1",
  kind: "bill",
  amountPaise: 12_000,
  entryDate: "2030-03-01",
  dueDate: null,
  paymentMode: null,
  note: "",
  items: [],
  custom: {},
  cancelledAt: null,
  cancelReason: null,
  createdAt: new Date(),
};

describe("entryDetails", () => {
  it("lists bill items, the note and the due date", () => {
    expect(
      entryDetails({
        ...base,
        note: "Weekly order",
        dueDate: "2030-03-31",
        items: [
          {
            name: "Rice",
            quantityMilli: 2_000,
            ratePaise: 6_000,
            amountPaise: 12_000,
          },
          {
            name: "Sugar",
            quantityMilli: 1_500,
            ratePaise: 4_500,
            amountPaise: 6_750,
          },
        ],
      }),
    ).toBe("Rice 2 × ₹60, Sugar 1.5 × ₹45. Weekly order. Due 31 Mar 2030");
  });

  it("says how a payment was made", () => {
    expect(entryDetails({ ...base, kind: "payment", paymentMode: "upi" })).toBe(
      "Paid by UPI",
    );
  });

  it("is empty for a bare bill", () => {
    expect(entryDetails(base)).toBe("");
  });
});

describe("previewLineTotal", () => {
  it("totals a valid row and ignores an incomplete one", () => {
    expect(previewLineTotal({ name: "Rice", quantity: "2", rate: "60" })).toBe(
      12_000,
    );
    expect(
      previewLineTotal({ name: "Rice", quantity: "2", rate: "" }),
    ).toBeNull();
  });
});
