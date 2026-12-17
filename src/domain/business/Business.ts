import type { BusinessName } from "./BusinessName";

export type Business = {
  id: string;
  ownerId: string;
  name: BusinessName;
  createdAt: Date;
};
