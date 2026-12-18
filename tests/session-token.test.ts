import { describe, expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { openSession, sealSession, MAX_SESSION_TOKEN_LENGTH } from "@/lib/session-token";
import { createInvoice, listInvoices, updateWorkerProfile } from "@/lib/mock-db";
import type { AuthSession } from "@/types";

const key = randomBytes(32);
const user = { id: "worker-001", name: "Demo", email: "demo@example.com", role: "Worker", department: "Ops" };
const makeSession = (): AuthSession => ({ user, expiresAt: 1000, createdInvoices: [] });

describe("portable demo session", () => {
  it("round-trips across independent calls, with key authentication and expiration", () => {
    const token = sealSession(makeSession(), key)!;
    expect(openSession(token, key, 999)).toEqual(makeSession());
    expect(openSession(token, randomBytes(32), 999)).toBeNull();
    const tampered = (token[0] === "A" ? "B" : "A") + token.slice(1);
    expect(openSession(tampered, key, 999)).toBeNull();
    expect(openSession(token, key, 1000)).toBeNull();
  });
  it("keeps mutable invoice and profile state isolated between sessions", () => {
    const first = makeSession();
    const second = makeSession();
    const invoice = createInvoice(first, {
      clientName: "Example", projectName: "Demo", serviceCategory: "support",
      date: "2026-01-01", gstRate: 18, items: [{ id: "1", description: "Demo", quantity: 1, rate: 100, amount: 0 }],
      attachments: [],
    });
    first.createdInvoices = [invoice];
    first.user = updateWorkerProfile(first.user, { name: "Changed Demo" })!;
    const reopened = openSession(sealSession(first, key)!, key, 999)!;
    expect(listInvoices(reopened)[0].id).toBe(invoice.id);
    expect(listInvoices(second).some((item) => item.id === invoice.id)).toBe(false);
    expect(second.user.name).toBe("Demo");
  });
  it("rejects oversized token payloads instead of losing browser state", () => {
    const session = makeSession();
    session.user = { ...user, name: "a".repeat(MAX_SESSION_TOKEN_LENGTH) };
    expect(sealSession(session, key)).toBeNull();
  });
});
