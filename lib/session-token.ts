import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import type { AuthSession } from "@/types";

export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const MAX_SESSION_TOKEN_LENGTH = 3800;

export function sealSession(session: AuthSession, key: Buffer): string | null {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const payload = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  const value = Buffer.concat([iv, cipher.getAuthTag(), payload]).toString("base64url");
  return value.length <= MAX_SESSION_TOKEN_LENGTH ? value : null;
}

export function openSession(value: string, key: Buffer, now = Date.now()): AuthSession | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value) || value.length > MAX_SESSION_TOKEN_LENGTH) return null;
  try {
    const bytes = Buffer.from(value, "base64url");
    if (bytes.length <= 28) return null;
    const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
    decipher.setAuthTag(bytes.subarray(12, 28));
    const plaintext = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]);
    const session = JSON.parse(plaintext.toString("utf8")) as AuthSession;
    if (!session.user?.id || !Number.isFinite(session.expiresAt) ||
        session.expiresAt <= now || !Array.isArray(session.createdInvoices)) return null;
    return session;
  } catch {
    return null;
  }
}
