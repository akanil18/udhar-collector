import { Email } from "@/domain/auth/Email";
import type { NewUser } from "@/domain/auth/ports";
import { Mobile } from "@/domain/shared/Mobile";
import { PersonName } from "@/domain/shared/PersonName";

/** A valid new user for tests; only the email usually matters. */
export function newUser(
  address = "a@shop.com",
  passwordHash = "hash",
): NewUser {
  return {
    email: Email.parse(address),
    passwordHash,
    firstName: PersonName.parse("Anil", "first name"),
    lastName: PersonName.parse("Kumar", "last name"),
    mobile: Mobile.parse("9876543210"),
  };
}
