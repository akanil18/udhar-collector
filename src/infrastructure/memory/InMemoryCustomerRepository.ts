import { randomUUID } from "node:crypto";
import type { Customer } from "@/domain/customer/Customer";
import {
  CustomerNotFoundError,
  DuplicateCustomerMobileError,
} from "@/domain/customer/errors";
import type {
  CustomerDetails,
  CustomerReader,
  CustomerWriter,
} from "@/domain/customer/ports";

export class InMemoryCustomerRepository
  implements CustomerReader, CustomerWriter
{
  private readonly customers = new Map<string, Customer>();

  async findById(businessId: string, id: string): Promise<Customer | null> {
    const customer = this.customers.get(id);
    return customer?.businessId === businessId ? customer : null;
  }

  async list(businessId: string, search?: string): Promise<Customer[]> {
    const text = (search ?? "").trim().toLowerCase();
    const digits = text.replace(/\D/g, "");
    return [...this.customers.values()]
      .filter((c) => c.businessId === businessId)
      .filter(
        (c) =>
          text === "" ||
          c.name.toLowerCase().includes(text) ||
          (digits !== "" && c.mobile.includes(digits)),
      )
      .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  }

  async create(
    businessId: string,
    details: CustomerDetails,
  ): Promise<Customer> {
    this.assertMobileFree(businessId, details.mobile.value);
    const customer: Customer = {
      id: randomUUID(),
      businessId,
      name: details.name.value,
      mobile: details.mobile.value,
      createdAt: new Date(),
    };
    this.customers.set(customer.id, customer);
    return customer;
  }

  async update(
    businessId: string,
    id: string,
    details: CustomerDetails,
  ): Promise<Customer> {
    const existing = await this.findById(businessId, id);
    if (!existing) throw new CustomerNotFoundError();
    this.assertMobileFree(businessId, details.mobile.value, id);
    const updated = {
      ...existing,
      name: details.name.value,
      mobile: details.mobile.value,
    };
    this.customers.set(id, updated);
    return updated;
  }

  private assertMobileFree(businessId: string, mobile: string, ownId?: string) {
    for (const c of this.customers.values()) {
      if (
        c.businessId === businessId &&
        c.mobile === mobile &&
        c.id !== ownId
      ) {
        throw new DuplicateCustomerMobileError();
      }
    }
  }
}
