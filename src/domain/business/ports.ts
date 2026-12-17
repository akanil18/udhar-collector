import type { Business } from "./Business";
import type { BusinessName } from "./BusinessName";

export interface BusinessReader {
  findByOwnerId(ownerId: string): Promise<Business | null>;
}

export interface BusinessWriter {
  /** Throws BusinessAlreadyExistsError if the owner already has a shop. */
  create(input: { ownerId: string; name: BusinessName }): Promise<Business>;
}
