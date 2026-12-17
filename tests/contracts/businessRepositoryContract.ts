import { beforeEach, describe, expect, it } from "vitest";
import { BusinessName } from "@/domain/business/BusinessName";
import { BusinessAlreadyExistsError } from "@/domain/business/errors";
import type { BusinessReader, BusinessWriter } from "@/domain/business/ports";

export type BusinessRepositoryFixture = {
  businesses: BusinessReader & BusinessWriter;
  /** Creates a new owner account and returns its id. */
  createOwner: () => Promise<string>;
};

/** Every implementation of the business repository must pass this suite. */
export function businessRepositoryContract(
  name: string,
  create: () => Promise<BusinessRepositoryFixture>,
) {
  describe(`${name}: business repository`, () => {
    let fixture: BusinessRepositoryFixture;

    beforeEach(async () => {
      fixture = await create();
    });

    it("creates a business and finds it by owner", async () => {
      const ownerId = await fixture.createOwner();
      const created = await fixture.businesses.create({
        ownerId,
        name: BusinessName.parse("Sharma Store"),
      });
      const found = await fixture.businesses.findByOwnerId(ownerId);
      expect(found?.id).toBe(created.id);
      expect(found?.name.value).toBe("Sharma Store");
    });

    it("returns null when the owner has no shop", async () => {
      const ownerId = await fixture.createOwner();
      expect(await fixture.businesses.findByOwnerId(ownerId)).toBeNull();
    });

    it("allows only one shop per owner", async () => {
      const ownerId = await fixture.createOwner();
      const name = BusinessName.parse("Sharma Store");
      await fixture.businesses.create({ ownerId, name });
      await expect(
        fixture.businesses.create({ ownerId, name }),
      ).rejects.toThrow(BusinessAlreadyExistsError);
    });

    it("keeps each owner's shop separate", async () => {
      const a = await fixture.createOwner();
      const b = await fixture.createOwner();
      await fixture.businesses.create({
        ownerId: a,
        name: BusinessName.parse("A Shop"),
      });
      expect(await fixture.businesses.findByOwnerId(b)).toBeNull();
    });
  });
}
