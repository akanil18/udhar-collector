import { beforeEach, describe, expect, it } from "vitest";
import {
  ColumnLimitReachedError,
  DuplicateColumnNameError,
  InvalidColumnTypeError,
} from "@/domain/ledger/errors";
import { InMemoryLedgerColumnRepository } from "@/infrastructure/memory/InMemoryLedgerColumnRepository";
import { LedgerColumnService } from "@/services/LedgerColumnService";

const SHOP = "shop-1";

describe("LedgerColumnService", () => {
  let service: LedgerColumnService;
  const names = async () => (await service.list(SHOP)).map((c) => c.name);

  beforeEach(() => {
    service = new LedgerColumnService(new InMemoryLedgerColumnRepository());
  });

  it("adds a column of a known type", async () => {
    const column = await service.add(SHOP, " Bill  no ", "text");
    expect(column).toMatchObject({ name: "Bill no", type: "text" });
    await expect(service.add(SHOP, "Formula", "formula")).rejects.toThrow(
      InvalidColumnTypeError,
    );
    await expect(service.add(SHOP, "bill no", "number")).rejects.toThrow(
      DuplicateColumnNameError,
    );
  });

  it("allows at most 10 visible columns", async () => {
    for (let i = 1; i <= 10; i += 1) await service.add(SHOP, `C${i}`, "text");
    await expect(service.add(SHOP, "C11", "text")).rejects.toThrow(
      ColumnLimitReachedError,
    );

    const first = (await service.list(SHOP))[0];
    await service.hide(SHOP, first.id);
    await expect(service.add(SHOP, "C11", "text")).resolves.toBeDefined();
    await expect(service.show(SHOP, first.id)).rejects.toThrow(
      ColumnLimitReachedError,
    );
  });

  it("renames, hides and shows a column", async () => {
    const column = await service.add(SHOP, "Item", "text");
    await service.rename(SHOP, column.id, "Product");
    await service.hide(SHOP, column.id);
    expect(await service.visible(SHOP)).toEqual([]);
    await service.show(SHOP, column.id);
    expect((await service.visible(SHOP)).map((c) => c.name)).toEqual([
      "Product",
    ]);
  });

  it("moves a column up or down, stopping at the ends", async () => {
    await service.add(SHOP, "A", "text");
    const b = await service.add(SHOP, "B", "text");
    await service.add(SHOP, "C", "text");

    await service.move(SHOP, b.id, "up");
    expect(await names()).toEqual(["B", "A", "C"]);
    await service.move(SHOP, b.id, "up");
    expect(await names()).toEqual(["B", "A", "C"]);
    await service.move(SHOP, b.id, "down");
    await service.move(SHOP, b.id, "down");
    expect(await names()).toEqual(["A", "C", "B"]);
  });
});
