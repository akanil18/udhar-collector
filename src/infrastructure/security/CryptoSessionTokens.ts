import { createHash, randomBytes } from "node:crypto";
import type { SessionTokens } from "@/domain/auth/ports";

export class CryptoSessionTokens implements SessionTokens {
  generate() {
    const token = randomBytes(32).toString("base64url");
    return { token, tokenHash: this.hash(token) };
  }

  hash(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
