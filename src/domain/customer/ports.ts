import type { Mobile } from "../shared/Mobile";
import type { Customer } from "./Customer";
import type { CustomerName } from "./CustomerName";

export type CustomerDetails = { name: CustomerName; mobile: Mobile };

export interface CustomerReader {
  findById(businessId: string, id: string): Promise<Customer | null>;
  /** Sorted by name. `search` matches part of a name or of a mobile number. */
  list(businessId: string, search?: string): Promise<Customer[]>;
}

export interface CustomerWriter {
  /** Throws DuplicateCustomerMobileError if the shop already has this mobile. */
  create(businessId: string, details: CustomerDetails): Promise<Customer>;
  /** Throws CustomerNotFoundError or DuplicateCustomerMobileError. */
  update(
    businessId: string,
    id: string,
    details: CustomerDetails,
  ): Promise<Customer>;
}
