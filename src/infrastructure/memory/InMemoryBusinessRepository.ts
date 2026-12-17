import { randomUUID } from "node:crypto";
import type { Business } from "@/domain/business/Business";
import type { BusinessName } from "@/domain/business/BusinessName";
import { BusinessAlreadyExistsError } from "@/domain/business/errors";
import type { BusinessReader, BusinessWriter } from "@/domain/business/ports";

export class InMemoryBusinessRepository
  implements BusinessReader, BusinessWriter
{
  private readonly byOwner = new Map<string, Business>();

  async findByOwnerId(ownerId: string): Promise<Business | null> {
    return this.byOwner.get(ownerId) ?? null;
  }

  async create(input: {
    ownerId: string;
    name: BusinessName;
  }): Promise<Business> {
    if (this.byOwner.has(input.ownerId)) throw new BusinessAlreadyExistsError();
    const business: Business = {
      id: randomUUID(),
      createdAt: new Date(),
      ...input,
    };
    this.byOwner.set(input.ownerId, business);
    return business;
  }
}
