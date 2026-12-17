import type { Clock } from "@/domain/auth/ports";
import type { CustomerReader } from "@/domain/customer/ports";
import type { LedgerEntryReader } from "@/domain/ledger/ports";
import { shopOverview, type ShopOverview } from "@/domain/reports/ShopOverview";
import { CalendarDate } from "@/domain/shared/CalendarDate";

export type DashboardView = {
  overview: ShopOverview;
  customerCount: number;
  /** Customer names by id, for the top dues and recent entries. */
  names: Map<string, string>;
  today: string;
};

type Dependencies = {
  customers: CustomerReader;
  entries: LedgerEntryReader;
  clock: Clock;
};

export class DashboardService {
  constructor(private readonly deps: Dependencies) {}

  async overview(businessId: string): Promise<DashboardView> {
    const [customers, entries] = await Promise.all([
      this.deps.customers.list(businessId),
      this.deps.entries.listForBusiness(businessId),
    ]);
    const today = CalendarDate.today(this.deps.clock.now());
    return {
      overview: shopOverview(entries, today),
      customerCount: customers.length,
      names: new Map(customers.map((c) => [c.id, c.name])),
      today: today.value,
    };
  }
}
