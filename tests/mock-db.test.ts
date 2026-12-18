import { describe, expect, it } from "vitest";
import { users } from "@/data/users";
import type { AuthSession } from "@/types";
import { createInvoice, updateWorkerProfile, validateInvoiceInput } from "@/lib/mock-db";

const session: AuthSession = {
  user: users[0],
  expiresAt: Date.now() + 60_000,
  createdInvoices: [],
};

const validPayload = {
  clientName: "Acme Builders",
  projectName: "Warehouse",
  serviceCategory: "construction",
  date: "2026-01-15",
  gstRate: 18,
  items: [
    { description: "Cement", quantity: 10, rate: 400, amount: 1 },
    { description: "Labour", quantity: 2, rate: 1500, amount: 999999 },
  ],
};

describe("validateInvoiceInput + createInvoice", () => {
  it("recomputes line amounts and totals, ignoring client-supplied amounts", () => {
    const result = validateInvoiceInput(validPayload);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const invoice = createInvoice(session, result.value);
    expect(invoice.items.map((i) => i.amount)).toEqual([4000, 3000]);
    expect(invoice.subtotal).toBe(7000);
    expect(invoice.total).toBe(8260);
    expect(invoice.status).toBe("Pending");
  });

  it.each([
    [{ ...validPayload, clientName: "" }, "clientName"],
    [{ ...validPayload, gstRate: 150 }, "gstRate"],
    [{ ...validPayload, gstRate: null }, "gstRate"],
    [{ ...validPayload, date: "2026-02-31" }, "date"],
    [{ ...validPayload, items: Array(4).fill(validPayload.items[0]) }, "three"],
    [{ ...validPayload, items: [] }, "line item"],
    [{ ...validPayload, items: [{ description: "x", quantity: 0, rate: 1 }] }, "quantity"],
    [{ ...validPayload, items: [{ description: "x", quantity: 1, rate: -5 }] }, "rate"],
  ])("rejects invalid payloads (%#)", (payload, message) => {
    const result = validateInvoiceInput(payload);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain(message);
  });
});

describe("updateWorkerProfile", () => {
  it("rejects another worker's email even with different letter case", () => {
    expect(updateWorkerProfile(users[0], { email: " FINANCE@EXAMPLE.COM " })).toBeNull();
    expect(updateWorkerProfile(users[0], { email: "not-an-email" })).toBeNull();
    const updated = updateWorkerProfile(users[0], { email: " OPERATIONS@EXAMPLE.COM " });
    expect(updated?.email).toBe("operations@example.com");
  });

  it("never returns the stored password", () => {
    const updated = updateWorkerProfile(users[0], { department: "Site Ops" });
    expect(updated).not.toBeNull();
    expect(updated).not.toHaveProperty("password");
    expect(updated?.department).toBe("Site Ops");
  });
});
