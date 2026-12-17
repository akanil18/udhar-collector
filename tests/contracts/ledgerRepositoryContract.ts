import { beforeEach, describe, expect, it } from "vitest";
import { ColumnName } from "@/domain/ledger/ColumnName";
import {
  ColumnNotFoundError,
  DuplicateColumnNameError,
  EntryAlreadyCancelledError,
  EntryNotFoundError,
} from "@/domain/ledger/errors";
import type { NewLedgerEntry } from "@/domain/ledger/LedgerEntry";
import type {
  LedgerColumnReader,
  LedgerColumnWriter,
  LedgerEntryReader,
  LedgerEntryWriter,
} from "@/domain/ledger/ports";

export type LedgerRepositoryFixture = {
  columns: LedgerColumnReader & LedgerColumnWriter;
  entries: LedgerEntryReader & LedgerEntryWriter;
  /** Creates a shop with one customer. */
  createShopWithCustomer: () => Promise<{ shop: string; customer: string }>;
};

const MISSING = "00000000-0000-0000-0000-000000000000";

const bill = (customerId: string, extra: Partial<NewLedgerEntry> = {}) =>
  ({
    customerId,
    kind: "bill",
    amountPaise: 12_000,
    entryDate: "2030-03-01",
    dueDate: "2030-03-31",
    paymentMode: null,
    note: "Monthly groceries",
    items: [
      {
        name: "Rice",
        quantityMilli: 2_000,
        ratePaise: 5_000,
        amountPaise: 10_000,
      },
      {
        name: "Salt",
        quantityMilli: 1_000,
        ratePaise: 2_000,
        amountPaise: 2_000,
      },
    ],
    custom: {},
    ...extra,
  }) satisfies NewLedgerEntry;

const payment = (customerId: string, extra: Partial<NewLedgerEntry> = {}) =>
  ({
    customerId,
    kind: "payment",
    amountPaise: 5_000,
    entryDate: "2030-03-05",
    dueDate: null,
    paymentMode: "upi",
    note: "",
    items: [],
    custom: {},
    ...extra,
  }) satisfies NewLedgerEntry;

/** Every implementation of the ledger repositories must pass this suite. */
export function ledgerRepositoryContract(
  name: string,
  create: () => Promise<LedgerRepositoryFixture>,
) {
  describe(`${name}: ledger columns`, () => {
    let fixture: LedgerRepositoryFixture;
    let shop: string;

    beforeEach(async () => {
      fixture = await create();
      shop = (await fixture.createShopWithCustomer()).shop;
    });

    const add = (n: string, businessId = shop) =>
      fixture.columns.addColumn(businessId, {
        name: ColumnName.parse(n),
        type: "text",
      });

    it("adds columns at the end, in order", async () => {
      await add("Item");
      await add("Bill no");
      const columns = await fixture.columns.listColumns(shop);
      expect(columns.map((c) => [c.name, c.type, c.hidden])).toEqual([
        ["Item", "text", false],
        ["Bill no", "text", false],
      ]);
      expect(columns[0].position).toBeLessThan(columns[1].position);
    });

    it("rejects a second column with the same name, ignoring case", async () => {
      await add("Item");
      await expect(add("ITEM")).rejects.toThrow(DuplicateColumnNameError);
    });

    it("keeps each shop's columns apart", async () => {
      const other = (await fixture.createShopWithCustomer()).shop;
      await add("Item");
      await expect(add("Item", other)).resolves.toBeDefined();
      expect(await fixture.columns.listColumns(other)).toHaveLength(1);
    });

    it("renames, hides and moves a column", async () => {
      const item = await add("Item");
      const note = await add("Note");
      await fixture.columns.updateColumn(shop, item.id, {
        name: ColumnName.parse("Product"),
        hidden: true,
        position: note.position + 1,
      });
      const columns = await fixture.columns.listColumns(shop);
      expect(columns.map((c) => [c.name, c.hidden])).toEqual([
        ["Note", false],
        ["Product", true],
      ]);
    });

    it("rejects renaming to another column's name", async () => {
      await add("Item");
      const note = await add("Note");
      await expect(
        fixture.columns.updateColumn(shop, note.id, {
          name: ColumnName.parse("item"),
        }),
      ).rejects.toThrow(DuplicateColumnNameError);
    });

    it("cannot change a missing column or another shop's", async () => {
      const other = (await fixture.createShopWithCustomer()).shop;
      const item = await add("Item");
      await expect(
        fixture.columns.updateColumn(other, item.id, { hidden: true }),
      ).rejects.toThrow(ColumnNotFoundError);
      await expect(
        fixture.columns.updateColumn(shop, MISSING, { hidden: true }),
      ).rejects.toThrow(ColumnNotFoundError);
    });
  });

  describe(`${name}: ledger entries`, () => {
    let fixture: LedgerRepositoryFixture;
    let shop: string;
    let customer: string;

    beforeEach(async () => {
      fixture = await create();
      ({ shop, customer } = await fixture.createShopWithCustomer());
    });

    it("stores a bill with its items and custom values", async () => {
      const column = await fixture.columns.addColumn(shop, {
        name: ColumnName.parse("Bill no"),
        type: "text",
      });
      const saved = await fixture.entries.addEntry(
        shop,
        bill(customer, { custom: { [column.id]: "A-17" } }),
      );
      const found = await fixture.entries.findEntry(shop, saved.id);
      expect(found).toMatchObject({
        businessId: shop,
        customerId: customer,
        kind: "bill",
        amountPaise: 12_000,
        entryDate: "2030-03-01",
        dueDate: "2030-03-31",
        note: "Monthly groceries",
        custom: { [column.id]: "A-17" },
        cancelledAt: null,
        cancelReason: null,
      });
      expect(found?.items.map((i) => i.name)).toEqual(["Rice", "Salt"]);
      expect(found?.items[0]).toEqual(bill(customer).items[0]);
    });

    it("stores a payment with its mode", async () => {
      const saved = await fixture.entries.addEntry(shop, payment(customer));
      expect(await fixture.entries.findEntry(shop, saved.id)).toMatchObject({
        kind: "payment",
        paymentMode: "upi",
        items: [],
        dueDate: null,
      });
    });

    it("lists a customer's entries and all of a shop's entries", async () => {
      const second = await fixture.createShopWithCustomer();
      await fixture.entries.addEntry(shop, bill(customer));
      await fixture.entries.addEntry(shop, payment(customer));
      await fixture.entries.addEntry(second.shop, bill(second.customer));

      expect(
        await fixture.entries.listForCustomer(shop, customer),
      ).toHaveLength(2);
      expect(await fixture.entries.listForBusiness(shop)).toHaveLength(2);
      expect(
        await fixture.entries.listForCustomer(second.shop, customer),
      ).toEqual([]);
    });

    it("cancels an entry once, keeping it with the reason", async () => {
      const saved = await fixture.entries.addEntry(shop, bill(customer));
      const at = new Date("2030-03-02T10:00:00Z");
      const cancelled = await fixture.entries.cancelEntry(
        shop,
        saved.id,
        "Wrong amount",
        at,
      );
      expect(cancelled.cancelReason).toBe("Wrong amount");
      expect(cancelled.cancelledAt?.toISOString()).toBe(at.toISOString());
      await expect(
        fixture.entries.cancelEntry(shop, saved.id, "Again", at),
      ).rejects.toThrow(EntryAlreadyCancelledError);
    });

    it("does not show or cancel another shop's entry", async () => {
      const other = (await fixture.createShopWithCustomer()).shop;
      const saved = await fixture.entries.addEntry(shop, bill(customer));
      expect(await fixture.entries.findEntry(other, saved.id)).toBeNull();
      expect(await fixture.entries.findEntry(shop, MISSING)).toBeNull();
      await expect(
        fixture.entries.cancelEntry(other, saved.id, "Hack", new Date()),
      ).rejects.toThrow(EntryNotFoundError);
    });
  });
}
