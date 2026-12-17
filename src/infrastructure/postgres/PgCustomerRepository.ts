import type pg from "pg";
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
import { withBusinessContext } from "./withUserContext";

type CustomerRow = {
  id: string;
  business_id: string;
  name: string;
  mobile: string;
  created_at: Date;
};

const COLUMNS = "id, business_id, name, mobile, created_at";
const UNIQUE_VIOLATION = "23505";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    mobile: row.mobile,
    createdAt: row.created_at,
  };
}

function rethrowDuplicate(error: unknown): never {
  if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
    throw new DuplicateCustomerMobileError();
  }
  throw error;
}

export class PgCustomerRepository implements CustomerReader, CustomerWriter {
  constructor(private readonly pool: pg.Pool) {}

  findById(businessId: string, id: string): Promise<Customer | null> {
    if (!UUID.test(id)) return Promise.resolve(null);
    return withBusinessContext(this.pool, businessId, async (db) => {
      const { rows } = await db.query<CustomerRow>(
        `SELECT ${COLUMNS} FROM customers WHERE id = $1 AND business_id = $2`,
        [id, businessId],
      );
      return rows[0] ? toCustomer(rows[0]) : null;
    });
  }

  list(businessId: string, search = ""): Promise<Customer[]> {
    const text = search.trim().toLowerCase();
    const digits = text.replace(/\D/g, "");
    return withBusinessContext(this.pool, businessId, async (db) => {
      // position() is used instead of LIKE so % and _ are plain characters.
      const { rows } = await db.query<CustomerRow>(
        `SELECT ${COLUMNS} FROM customers
         WHERE business_id = $1
           AND ($2 = '' OR position($2 in lower(name)) > 0
                OR ($3 <> '' AND position($3 in mobile) > 0))
         ORDER BY lower(name), id`,
        [businessId, text, digits],
      );
      return rows.map(toCustomer);
    });
  }

  async create(
    businessId: string,
    details: CustomerDetails,
  ): Promise<Customer> {
    try {
      return await withBusinessContext(this.pool, businessId, async (db) => {
        const { rows } = await db.query<CustomerRow>(
          `INSERT INTO customers (business_id, name, mobile)
           VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
          [businessId, details.name.value, details.mobile.value],
        );
        return toCustomer(rows[0]);
      });
    } catch (error) {
      return rethrowDuplicate(error);
    }
  }

  async update(
    businessId: string,
    id: string,
    details: CustomerDetails,
  ): Promise<Customer> {
    if (!UUID.test(id)) throw new CustomerNotFoundError();
    try {
      const customer = await withBusinessContext(
        this.pool,
        businessId,
        async (db) => {
          const { rows } = await db.query<CustomerRow>(
            `UPDATE customers SET name = $3, mobile = $4
             WHERE id = $1 AND business_id = $2 RETURNING ${COLUMNS}`,
            [id, businessId, details.name.value, details.mobile.value],
          );
          return rows[0] ? toCustomer(rows[0]) : null;
        },
      );
      if (!customer) throw new CustomerNotFoundError();
      return customer;
    } catch (error) {
      if (error instanceof CustomerNotFoundError) throw error;
      return rethrowDuplicate(error);
    }
  }
}
