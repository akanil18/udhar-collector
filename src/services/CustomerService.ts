import type { Customer } from "@/domain/customer/Customer";
import { CustomerName } from "@/domain/customer/CustomerName";
import { CustomerNotFoundError } from "@/domain/customer/errors";
import type { CustomerReader, CustomerWriter } from "@/domain/customer/ports";
import { Mobile } from "@/domain/shared/Mobile";

export class CustomerService {
  constructor(private readonly customers: CustomerReader & CustomerWriter) {}

  async add(
    businessId: string,
    rawName: string,
    rawMobile: string,
  ): Promise<Customer> {
    return this.customers.create(businessId, this.parse(rawName, rawMobile));
  }

  async update(
    businessId: string,
    id: string,
    rawName: string,
    rawMobile: string,
  ): Promise<Customer> {
    return this.customers.update(
      businessId,
      id,
      this.parse(rawName, rawMobile),
    );
  }

  async list(businessId: string, search?: string): Promise<Customer[]> {
    return this.customers.list(businessId, search);
  }

  async get(businessId: string, id: string): Promise<Customer> {
    const customer = await this.customers.findById(businessId, id);
    if (!customer) throw new CustomerNotFoundError();
    return customer;
  }

  private parse(rawName: string, rawMobile: string) {
    return {
      name: CustomerName.parse(rawName),
      mobile: Mobile.parse(rawMobile),
    };
  }
}
