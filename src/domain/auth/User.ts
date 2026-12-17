import type { Email } from "./Email";

export type User = {
  id: string;
  email: Email;
  passwordHash: string;
  firstName: string;
  lastName: string;
  mobile: string;
  createdAt: Date;
};

/** Full name, or the email for accounts created before names were collected. */
export function displayName(user: User): string {
  return `${user.firstName} ${user.lastName}`.trim() || user.email.value;
}
