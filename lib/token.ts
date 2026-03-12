import { randomBytes } from "crypto";

/** Generates a cryptographically strong URL-safe token (43 chars). */
export function generateSecureToken(): string {
  return randomBytes(32).toString("base64url");
}
