import type { User } from "@/domain/auth/User";
import { BusinessName } from "@/domain/business/BusinessName";
import type { AuthService, RegistrationInput } from "./AuthService";
import type { BusinessService } from "./BusinessService";

export type SignUpInput = RegistrationInput & { shopName: string };

/** Opens an owner's account and shop in one step. */
export class SignUpService {
  constructor(
    private readonly auth: AuthService,
    private readonly business: BusinessService,
  ) {}

  async signUp(input: SignUpInput): Promise<User> {
    // Checked first so a bad shop name never leaves an account without a shop.
    BusinessName.parse(input.shopName);
    const user = await this.auth.register(input);
    await this.business.setUp(user.id, input.shopName);
    return user;
  }
}
