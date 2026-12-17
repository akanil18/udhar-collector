import { beforeEach, describe, expect, it } from "vitest";
import { CustomerName } from "@/domain/customer/CustomerName";
import {
  CustomerNotFoundError,
  DuplicateCustomerMobileError,
} from "@/domain/customer/errors";
import type {
  CustomerDetails,
  CustomerReader,
  CustomerWriter,
} from "@/domain/customer/ports";
import { Mobile } from "@/domain/shared/Mobile";

export type CustomerRepositoryFixture = {
  customers: CustomerReader & CustomerWriter;
  /** Creates a new shop and returns its id. */
  createBusiness: () => Promise<string>;
};

const details = (name: string, mobile: string): CustomerDetails => ({
  name: CustomerName.parse(name),
  mobile: Mobile.parse(mobile),
});

/** Every implementation of the customer repository must pass this suite. */
export function customerRepositoryContract(
  name: string,
  create: () => Promise<CustomerRepositoryFixture>,
) {
  describe(`${name}: customer repository`, () => {
    let fixture: CustomerRepositoryFixture;
    let shop: string;

    beforeEach(async () => {
      fixture = await create();
      shop = await fixture.createBusiness();
    });

    const add = (n: string, m: string, businessId = shop) =>
      fixture.customers.create(businessId, details(n, m));

    it("creates a customer and finds it by id", async () => {
      const created = await add("Ramesh Kumar", "9876543210");
      const found = await fixture.customers.findById(shop, created.id);
      expect(found).toMatchObject({
        name: "Ramesh Kumar",
        mobile: "9876543210",
        businessId: shop,
      });
    });

    it("rejects a duplicate mobile in the same shop", async () => {
      await add("Ramesh", "9876543210");
      await expect(add("Someone Else", "9876543210")).rejects.toThrow(
        DuplicateCustomerMobileError,
      );
    });

    it("allows the same mobile in different shops", async () => {
      const other = await fixture.createBusiness();
      await add("Ramesh", "9876543210");
      await expect(add("Ramesh", "9876543210", other)).resolves.toBeDefined();
    });

    it("does not show a customer to another shop", async () => {
      const other = await fixture.createBusiness();
      const created = await add("Ramesh", "9876543210");
      expect(await fixture.customers.findById(other, created.id)).toBeNull();
      expect(await fixture.customers.list(other)).toEqual([]);
    });

    it("lists a shop's customers sorted by name, ignoring case", async () => {
      await add("sunita", "9876543211");
      await add("Anil", "9876543212");
      await add("Bharat", "9876543213");
      const names = (await fixture.customers.list(shop)).map((c) => c.name);
      expect(names).toEqual(["Anil", "Bharat", "sunita"]);
    });

    it("searches by part of a name, ignoring case", async () => {
      await add("Ramesh Kumar", "9876543211");
      await add("Sunita", "9876543212");
      const found = await fixture.customers.list(shop, "MESH");
      expect(found.map((c) => c.name)).toEqual(["Ramesh Kumar"]);
    });

    it("searches by part of a mobile number", async () => {
      await add("Ramesh", "9876543211");
      await add("Sunita", "9123456789");
      const found = await fixture.customers.list(shop, "98765");
      expect(found.map((c) => c.name)).toEqual(["Ramesh"]);
    });

    it("treats % and _ in a search as plain characters", async () => {
      await add("Ramesh", "9876543211");
      expect(await fixture.customers.list(shop, "%")).toEqual([]);
      expect(await fixture.customers.list(shop, "_")).toEqual([]);
    });

    it("updates name and mobile", async () => {
      const created = await add("Ramesh", "9876543211");
      const updated = await fixture.customers.update(
        shop,
        created.id,
        details("Ramesh Kumar", "9876543299"),
      );
      expect(updated).toMatchObject({
        name: "Ramesh Kumar",
        mobile: "9876543299",
      });
      expect((await fixture.customers.findById(shop, created.id))?.mobile).toBe(
        "9876543299",
      );
    });

    it("allows saving a customer with their own mobile unchanged", async () => {
      const created = await add("Ramesh", "9876543211");
      await expect(
        fixture.customers.update(
          shop,
          created.id,
          details("Ramesh K", "9876543211"),
        ),
      ).resolves.toBeDefined();
    });

    it("rejects updating to another customer's mobile", async () => {
      await add("Sunita", "9876543212");
      const ramesh = await add("Ramesh", "9876543211");
      await expect(
        fixture.customers.update(
          shop,
          ramesh.id,
          details("Ramesh", "9876543212"),
        ),
      ).rejects.toThrow(DuplicateCustomerMobileError);
    });

    it("cannot update a missing customer or one from another shop", async () => {
      const other = await fixture.createBusiness();
      const created = await add("Ramesh", "9876543211");
      await expect(
        fixture.customers.update(
          other,
          created.id,
          details("Hacked", "9876543211"),
        ),
      ).rejects.toThrow(CustomerNotFoundError);
      await expect(
        fixture.customers.update(
          shop,
          "00000000-0000-0000-0000-000000000000",
          details("Nobody", "9000000000"),
        ),
      ).rejects.toThrow(CustomerNotFoundError);
    });
  });
}
