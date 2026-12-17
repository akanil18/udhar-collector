import type { Email } from "./Email";

export type User = {
  id: string;
  email: Email;
  passwordHash: string;
  createdAt: Date;
};
