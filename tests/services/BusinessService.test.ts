import { beforeEach, describe, expect, it } from "vitest";
import {
  BusinessAlreadyExistsError,
  InvalidBusinessNameError,
} from "@/domain/business/errors";
import { InMemoryBusinessRepository } from "@/infrastructure/memory/InMemoryBusinessRepository";
import { BusinessService } from "@/services/BusinessService";

describe("BusinessService", () => {
  let service: BusinessService;

  beforeEach(() => {
    service = new BusinessService(new InMemoryBusinessRepository());
  });

  it("sets up a shop for an owner", async () => {
    const business = await service.setUp("owner-1", "  Sharma  Store ");
    expect(business.ownerId).toBe("owner-1");
    expect(business.name.value).toBe("Sharma Store");
  });

  it("finds the owner's shop afterwards", async () => {
    await service.setUp("owner-1", "Sharma Store");
    expect((await service.findForOwner("owner-1"))?.name.value).toBe(
      "Sharma Store",
    );
  });

  it("returns null when no shop was set up", async () => {
    expect(await service.findForOwner("owner-1")).toBeNull();
  });

  it("rejects a blank name", async () => {
    await expect(service.setUp("owner-1", "  ")).rejects.toThrow(
      InvalidBusinessNameError,
    );
  });

  it("rejects a second shop for the same owner", async () => {
    await service.setUp("owner-1", "First");
    await expect(service.setUp("owner-1", "Second")).rejects.toThrow(
      BusinessAlreadyExistsError,
    );
  });
});
