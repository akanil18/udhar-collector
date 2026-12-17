import { beforeEach, describe, expect, it } from "vitest";
import { CustomerName } from "@/domain/customer/CustomerName";
import { CustomerNotFoundError } from "@/domain/customer/errors";
import { ColumnName } from "@/domain/ledger/ColumnName";
import {
  DueDateBeforeBillError,
  EmptyBillError,
  EntryAlreadyCancelledError,
  FutureDateError,
  InvalidCancelReasonError,
  InvalidColumnValueError,
  InvalidNoteError,
  InvalidPaymentModeError,
  TooManyItemsError,
  ZeroAmountError,
} from "@/domain/ledger/errors";
import { InvalidAmountError } from "@/domain/shared/errors";
import { Mobile } from "@/domain/shared/Mobile";
import { InMemoryCustomerRepository } from "@/infrastructure/memory/InMemoryCustomerRepository";
import { InMemoryLedgerColumnRepository } from "@/infrastructure/memory/InMemoryLedgerColumnRepository";
import { InMemoryLedgerEntryRepository } from "@/infrastructure/memory/InMemoryLedgerEntryRepository";
import { LedgerService } from "@/services/LedgerService";
import { FakeClock } from "../support/fakes";

const SHOP = "shop-1";
// 2030-03-15 10:00 in India.
const NOW = new Date("2030-03-15T04:30:00Z");

describe("LedgerService", () => {
  let service: LedgerService;
  let customers: InMemoryCustomerRepository;
  let columns: InMemoryLedgerColumnRepository;
  let customerId: string;

  const addCustomer = async (mobile: string) =>
    (
      await customers.create(SHOP, {
        name: CustomerName.parse("Ramesh"),
        mobile: Mobile.parse(mobile),
      })
    ).id;

  beforeEach(async () => {
    customers = new InMemoryCustomerRepository();
    columns = new InMemoryLedgerColumnRepository();
    service = new LedgerService({
      customers,
      columns,
      entries: new InMemoryLedgerEntryRepository(),
      clock: new FakeClock(NOW),
    });
    customerId = await addCustomer("9876543210");
  });

  describe("bills", () => {
    it("totals the items, skipping blank item rows", async () => {
      const bill = await service.addBill(SHOP, customerId, {
        date: "2030-03-10",
        items: [
          { name: "Rice", quantity: "2", rate: "60" },
          { name: "", quantity: "", rate: "" },
          { name: "Sugar", quantity: "1.5", rate: "45" },
        ],
      });
      expect(bill.amountPaise).toBe(18_750);
      expect(bill.items.map((i) => i.name)).toEqual(["Rice", "Sugar"]);
      expect(bill.kind).toBe("bill");
      expect(bill.paymentMode).toBeNull();
    });

    it("takes a typed amount when there are no items", async () => {
      const bill = await service.addBill(SHOP, customerId, {
        date: "2030-03-10",
        items: [],
        amount: "1,250.50",
        dueDate: "2030-04-10",
        note: " Old balance ",
      });
      expect(bill).toMatchObject({
        amountPaise: 125_050,
        dueDate: "2030-04-10",
        note: "Old balance",
      });
    });

    it("rejects an empty bill and a zero bill", async () => {
      await expect(
        service.addBill(SHOP, customerId, { date: "2030-03-10", items: [] }),
      ).rejects.toThrow(EmptyBillError);
      await expect(
        service.addBill(SHOP, customerId, {
          date: "2030-03-10",
          items: [],
          amount: "0",
        }),
      ).rejects.toThrow(ZeroAmountError);
    });

    it("checks dates: not in the future, due date not before the bill", async () => {
      await expect(
        service.addBill(SHOP, customerId, {
          date: "2030-03-16",
          items: [],
          amount: "10",
        }),
      ).rejects.toThrow(FutureDateError);
      await expect(
        service.addBill(SHOP, customerId, {
          date: "2030-03-10",
          dueDate: "2030-03-09",
          items: [],
          amount: "10",
        }),
      ).rejects.toThrow(DueDateBeforeBillError);
    });

    it("limits a bill to 50 items and notes to 200 characters", async () => {
      const item = { name: "Pen", quantity: "1", rate: "5" };
      await expect(
        service.addBill(SHOP, customerId, {
          date: "2030-03-10",
          items: Array.from({ length: 51 }, () => item),
        }),
      ).rejects.toThrow(TooManyItemsError);
      await expect(
        service.addBill(SHOP, customerId, {
          date: "2030-03-10",
          items: [item],
          note: "x".repeat(201),
        }),
      ).rejects.toThrow(InvalidNoteError);
    });

    it("refuses a customer from another shop", async () => {
      await expect(
        service.addBill("shop-2", customerId, {
          date: "2030-03-10",
          items: [],
          amount: "10",
        }),
      ).rejects.toThrow(CustomerNotFoundError);
    });
  });

  describe("payments", () => {
    it("records the amount and how it was paid", async () => {
      const payment = await service.addPayment(SHOP, customerId, {
        date: "2030-03-15",
        amount: "500",
        mode: "upi",
      });
      expect(payment).toMatchObject({
        kind: "payment",
        amountPaise: 50_000,
        paymentMode: "upi",
        items: [],
        dueDate: null,
      });
    });

    it("rejects a bad amount or mode", async () => {
      const valid = { date: "2030-03-15", amount: "500", mode: "cash" };
      await expect(
        service.addPayment(SHOP, customerId, { ...valid, amount: "abc" }),
      ).rejects.toThrow(InvalidAmountError);
      await expect(
        service.addPayment(SHOP, customerId, { ...valid, amount: "0.00" }),
      ).rejects.toThrow(ZeroAmountError);
      await expect(
        service.addPayment(SHOP, customerId, { ...valid, mode: "cheque" }),
      ).rejects.toThrow(InvalidPaymentModeError);
    });
  });

  describe("custom columns", () => {
    it("checks and keeps values for visible columns only", async () => {
      const qty = await columns.addColumn(SHOP, {
        name: ColumnName.parse("Bags"),
        type: "number",
      });
      const hidden = await columns.addColumn(SHOP, {
        name: ColumnName.parse("Old"),
        type: "text",
      });
      await columns.updateColumn(SHOP, hidden.id, { hidden: true });

      const bill = await service.addBill(SHOP, customerId, {
        date: "2030-03-10",
        items: [],
        amount: "10",
        custom: { [qty.id]: "3", [hidden.id]: "ignored", unknown: "x" },
      });
      expect(bill.custom).toEqual({ [qty.id]: "3" });

      await expect(
        service.addPayment(SHOP, customerId, {
          date: "2030-03-10",
          amount: "10",
          mode: "cash",
          custom: { [qty.id]: "three" },
        }),
      ).rejects.toThrow(InvalidColumnValueError);
    });
  });

  describe("sheet", () => {
    it("shows the customer, rows with balances, and the totals", async () => {
      await service.addBill(SHOP, customerId, {
        date: "2030-03-01",
        dueDate: "2030-03-10",
        items: [],
        amount: "1000",
      });
      await service.addPayment(SHOP, customerId, {
        date: "2030-03-05",
        amount: "400",
        mode: "cash",
      });

      const sheet = await service.sheet(SHOP, customerId);
      expect(sheet.customer.id).toBe(customerId);
      expect(sheet.rows.map((r) => r.balancePaise)).toEqual([100_000, 60_000]);
      expect(sheet.summary).toMatchObject({
        duePaise: 60_000,
        overduePaise: 60_000,
      });
    });

    it("cancels an entry with a reason, once", async () => {
      const bill = await service.addBill(SHOP, customerId, {
        date: "2030-03-01",
        items: [],
        amount: "1000",
      });
      await expect(service.cancel(SHOP, bill.id, "  ")).rejects.toThrow(
        InvalidCancelReasonError,
      );
      await service.cancel(SHOP, bill.id, "Wrong customer");
      await expect(service.cancel(SHOP, bill.id, "Again")).rejects.toThrow(
        EntryAlreadyCancelledError,
      );
      const sheet = await service.sheet(SHOP, customerId);
      expect(sheet.summary.duePaise).toBe(0);
      expect(sheet.rows[0].entry.cancelReason).toBe("Wrong customer");
    });
  });

  it("summarises every customer of the shop", async () => {
    const other = await addCustomer("9876543211");
    await service.addBill(SHOP, customerId, {
      date: "2030-03-01",
      items: [],
      amount: "100",
    });
    await service.addBill(SHOP, other, {
      date: "2030-03-01",
      items: [],
      amount: "250",
    });
    const summaries = await service.customerSummaries(SHOP);
    expect(summaries.get(customerId)?.duePaise).toBe(10_000);
    expect(summaries.get(other)?.duePaise).toBe(25_000);
  });
});
