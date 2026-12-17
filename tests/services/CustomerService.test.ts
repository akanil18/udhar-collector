import { beforeEach, describe, expect, it } from "vitest";
import {
  CustomerNotFoundError,
  DuplicateCustomerMobileError,
  InvalidCustomerNameError,
} from "@/domain/customer/errors";
import { InvalidMobileError } from "@/domain/shared/errors";
import { InMemoryCustomerRepository } from "@/infrastructure/memory/InMemoryCustomerRepository";
import { CustomerService } from "@/services/CustomerService";

const SHOP = "shop-1";

describe("CustomerService", () => {
  let service: CustomerService;

  beforeEach(() => {
    service = new CustomerService(new InMemoryCustomerRepository());
  });

  it("adds a customer with a tidied name and a normalised mobile", async () => {
    const customer = await service.add(
      SHOP,
      "  Ramesh   Kumar ",
      "+91 98765 43210",
    );
    expect(customer).toMatchObject({
      name: "Ramesh Kumar",
      mobile: "9876543210",
    });
  });

  it("rejects a blank name and a bad mobile", async () => {
    await expect(service.add(SHOP, " ", "9876543210")).rejects.toThrow(
      InvalidCustomerNameError,
    );
    await expect(service.add(SHOP, "Ramesh", "123")).rejects.toThrow(
      InvalidMobileError,
    );
  });

  it("rejects the same mobile written differently", async () => {
    await service.add(SHOP, "Ramesh", "9876543210");
    await expect(service.add(SHOP, "Other", "+91 98765-43210")).rejects.toThrow(
      DuplicateCustomerMobileError,
    );
  });

  it("lists and searches the shop's customers", async () => {
    await service.add(SHOP, "Sunita", "9876543211");
    await service.add(SHOP, "Anil", "9876543212");
    expect((await service.list(SHOP)).map((c) => c.name)).toEqual([
      "Anil",
      "Sunita",
    ]);
    expect((await service.list(SHOP, "sun")).map((c) => c.name)).toEqual([
      "Sunita",
    ]);
  });

  it("does not show one shop's customers to another", async () => {
    await service.add(SHOP, "Ramesh", "9876543210");
    expect(await service.list("shop-2")).toEqual([]);
  });

  it("gets a customer, and says so when it does not exist", async () => {
    const { id } = await service.add(SHOP, "Ramesh", "9876543210");
    expect((await service.get(SHOP, id)).name).toBe("Ramesh");
    await expect(service.get(SHOP, "missing")).rejects.toThrow(
      CustomerNotFoundError,
    );
  });

  it("updates a customer", async () => {
    const { id } = await service.add(SHOP, "Ramesh", "9876543210");
    const updated = await service.update(
      SHOP,
      id,
      "Ramesh Kumar",
      "9876543299",
    );
    expect(updated).toMatchObject({
      name: "Ramesh Kumar",
      mobile: "9876543299",
    });
  });
});
