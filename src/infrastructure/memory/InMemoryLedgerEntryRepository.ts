import { randomUUID } from "node:crypto";
import {
  EntryAlreadyCancelledError,
  EntryNotFoundError,
} from "@/domain/ledger/errors";
import type { LedgerEntry, NewLedgerEntry } from "@/domain/ledger/LedgerEntry";
import type {
  LedgerEntryReader,
  LedgerEntryWriter,
} from "@/domain/ledger/ports";

export class InMemoryLedgerEntryRepository
  implements LedgerEntryReader, LedgerEntryWriter
{
  private readonly entries = new Map<string, LedgerEntry>();

  async findEntry(businessId: string, id: string): Promise<LedgerEntry | null> {
    const entry = this.entries.get(id);
    return entry?.businessId === businessId ? entry : null;
  }

  async listForCustomer(
    businessId: string,
    customerId: string,
  ): Promise<LedgerEntry[]> {
    return (await this.listForBusiness(businessId)).filter(
      (e) => e.customerId === customerId,
    );
  }

  async listForBusiness(businessId: string): Promise<LedgerEntry[]> {
    return [...this.entries.values()].filter(
      (e) => e.businessId === businessId,
    );
  }

  async addEntry(
    businessId: string,
    entry: NewLedgerEntry,
  ): Promise<LedgerEntry> {
    const created: LedgerEntry = {
      ...entry,
      id: randomUUID(),
      businessId,
      items: entry.items.map((item) => ({ ...item })),
      custom: { ...entry.custom },
      cancelledAt: null,
      cancelReason: null,
      createdAt: new Date(),
    };
    this.entries.set(created.id, created);
    return created;
  }

  async cancelEntry(
    businessId: string,
    id: string,
    reason: string,
    at: Date,
  ): Promise<LedgerEntry> {
    const entry = await this.findEntry(businessId, id);
    if (!entry) throw new EntryNotFoundError();
    if (entry.cancelledAt) throw new EntryAlreadyCancelledError();
    const cancelled = { ...entry, cancelledAt: at, cancelReason: reason };
    this.entries.set(id, cancelled);
    return cancelled;
  }
}
