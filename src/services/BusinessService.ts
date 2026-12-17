import type { Business } from "@/domain/business/Business";
import { BusinessName } from "@/domain/business/BusinessName";
import type { BusinessReader, BusinessWriter } from "@/domain/business/ports";

export class BusinessService {
  constructor(private readonly businesses: BusinessReader & BusinessWriter) {}

  async setUp(ownerId: string, rawName: string): Promise<Business> {
    return this.businesses.create({
      ownerId,
      name: BusinessName.parse(rawName),
    });
  }

  findForOwner(ownerId: string): Promise<Business | null> {
    return this.businesses.findByOwnerId(ownerId);
  }
}
