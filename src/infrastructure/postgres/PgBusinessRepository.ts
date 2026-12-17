import type pg from "pg";
import type { Business } from "@/domain/business/Business";
import { BusinessName } from "@/domain/business/BusinessName";
import { BusinessAlreadyExistsError } from "@/domain/business/errors";
import type { BusinessReader, BusinessWriter } from "@/domain/business/ports";
import { withUserContext } from "./withUserContext";

type BusinessRow = {
  id: string;
  owner_id: string;
  name: string;
  created_at: Date;
};

const COLUMNS = "id, owner_id, name, created_at";
const UNIQUE_VIOLATION = "23505";

function toBusiness(row: BusinessRow): Business {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: BusinessName.parse(row.name),
    createdAt: row.created_at,
  };
}

export class PgBusinessRepository implements BusinessReader, BusinessWriter {
  constructor(private readonly pool: pg.Pool) {}

  findByOwnerId(ownerId: string): Promise<Business | null> {
    return withUserContext(this.pool, ownerId, async (db) => {
      const { rows } = await db.query<BusinessRow>(
        `SELECT ${COLUMNS} FROM businesses WHERE owner_id = $1`,
        [ownerId],
      );
      return rows[0] ? toBusiness(rows[0]) : null;
    });
  }

  async create(input: {
    ownerId: string;
    name: BusinessName;
  }): Promise<Business> {
    try {
      return await withUserContext(this.pool, input.ownerId, async (db) => {
        const { rows } = await db.query<BusinessRow>(
          `INSERT INTO businesses (owner_id, name) VALUES ($1, $2) RETURNING ${COLUMNS}`,
          [input.ownerId, input.name.value],
        );
        return toBusiness(rows[0]);
      });
    } catch (error) {
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        throw new BusinessAlreadyExistsError();
      }
      throw error;
    }
  }
}
