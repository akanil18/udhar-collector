import { describe, expect, it } from "vitest";
import { CustomerName } from "@/domain/customer/CustomerName";
import { Mobile } from "@/domain/shared/Mobile";
import { InMemoryCustomerRepository } from "@/infrastructure/memory/InMemoryCustomerRepository";
import { InMemoryLedgerColumnRepository } from "@/infrastructure/memory/InMemoryLedgerColumnRepository";
import { InMemoryLedgerEntryRepository } from "@/infrastructure/memory/InMemoryLedgerEntryRepository";
import { DashboardService } from "@/services/DashboardService";
import { LedgerService } from "@/services/LedgerService";
import { FakeClock } from "../support/fakes";

const SHOP = "shop-1";

describe("DashboardService", () => {
  it("matches the totals on the customer pages and names the customers", async () => {
    const customers = new InMemoryCustomerRepository();
    const entries = new InMemoryLedgerEntryRepository();
    const clock = new FakeClock(new Date("2030-03-15T04:30:00Z"));
    const ledger = new LedgerService({
      customers,
      entries,
      columns: new InMemoryLedgerColumnRepository(),
      clock,
    });
    const dashboard = new DashboardService({ customers, entries, clock });

    const ramesh = await customers.create(SHOP, {
      name: CustomerName.parse("Ramesh"),
      mobile: Mobile.parse("9876543210"),
    });
    await ledger.addBill(SHOP, ramesh.id, {
      date: "2030-03-01",
      items: [],
      amount: "700",
    });
    await ledger.addPayment(SHOP, ramesh.id, {
      date: "2030-03-02",
      amount: "200",
      mode: "cash",
    });

    const view = await dashboard.overview(SHOP);
    const sheet = await ledger.sheet(SHOP, ramesh.id);
    expect(view.overview.outstandingPaise).toBe(sheet.summary.duePaise);
    expect(view.overview.collectedThisMonthPaise).toBe(20_000);
    expect(view.customerCount).toBe(1);
    expect(view.names.get(ramesh.id)).toBe("Ramesh");
    expect(view.today).toBe("2030-03-15");
  });
});
