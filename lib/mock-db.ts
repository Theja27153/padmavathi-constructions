import crypto from "crypto";
import { invoices as seedInvoices } from "@/data/invoices";
import { users as seedUsers } from "@/data/users";
import { AuthSession, DashboardSummary, Invoice, InvoiceItem, User } from "@/types";
import { generateInvoiceNumber } from "./utils";

export const listInvoices = (session: AuthSession) =>
  [...session.createdInvoices, ...seedInvoices.filter((invoice) => invoice.workerId === session.user.id)];

export const getInvoiceById = (session: AuthSession, id: string) =>
  listInvoices(session).find((invoice) => invoice.id === id);

export const MAX_CREATED_INVOICES = 2;
export const MAX_LINE_ITEMS = 3;

export type InvoiceInput = {
  clientName: string;
  projectName: string;
  serviceCategory: string;
  date: string;
  gstRate: number;
  items: InvoiceItem[];
  attachments: string[];
};

type ValidationResult = { ok: true; value: InvoiceInput } | { ok: false; error: string };

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

/** Validate an untrusted invoice payload. Line amounts and totals from the client are ignored. */
export const validateInvoiceInput = (payload: unknown): ValidationResult => {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Invoice payload must be an object." };
  }
  const p = payload as Record<string, unknown>;

  for (const field of ["clientName", "projectName", "serviceCategory", "date"] as const) {
    if (!isNonEmptyString(p[field]) || p[field].trim().length > 60) {
      return { ok: false, error: `${field} is required (max 60 characters).` };
    }
  }

  const date = p.date as string;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) {
    return { ok: false, error: "Enter a valid invoice date." };
  }
  const gstRate = p.gstRate === undefined ? 18 : p.gstRate;
  if (typeof gstRate !== "number" || !Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100) {
    return { ok: false, error: "gstRate must be between 0 and 100." };
  }

  if (!Array.isArray(p.items) || p.items.length === 0) {
    return { ok: false, error: "At least one line item is required." };
  }

  if (p.items.length > MAX_LINE_ITEMS) return { ok: false, error: "A demo invoice supports up to three line items." };
  const items: InvoiceItem[] = [];
  for (const [index, raw] of p.items.entries()) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const quantity = item.quantity;
    const rate = item.rate;
    if (!isNonEmptyString(item.description) || item.description.trim().length > 60) {
      return { ok: false, error: `Item ${index + 1}: description is required (max 60 characters).` };
    }
    if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0 || quantity > 1_000_000) {
      return { ok: false, error: `Item ${index + 1}: quantity must be between 0 and 1,000,000.` };
    }
    if (typeof rate !== "number" || !Number.isFinite(rate) || rate < 0 || rate > 1_000_000) {
      return { ok: false, error: `Item ${index + 1}: rate must be 0 to 1,000,000.` };
    }
    items.push({
      id: crypto.randomUUID(),
      description: item.description.trim(),
      quantity,
      rate,
      amount: 0, // recomputed in createInvoice
    });
  }

  return {
    ok: true,
    value: {
      clientName: (p.clientName as string).trim(),
      projectName: (p.projectName as string).trim(),
      serviceCategory: (p.serviceCategory as string).trim(),
      date: (p.date as string).trim(),
      gstRate,
      items,
      attachments: [],
    },
  };
};

export const createInvoice = (session: AuthSession, payload: InvoiceInput) => {
  // Never trust client-supplied amounts: recompute every line and the totals server-side.
  const items = payload.items.map((item) => ({ ...item, amount: item.quantity * item.rate }));
  const subtotal = items.reduce((acc, item) => acc + item.amount, 0);
  const total = Math.round(subtotal * (1 + payload.gstRate / 100));
  const invoice: Invoice = {
    id: crypto.randomUUID(),
    number: generateInvoiceNumber(seedInvoices.length + session.createdInvoices.length),
    status: "Pending",
    notes: "Submitted via worker portal",
    ...payload,
    workerId: session.user.id,
    items,
    subtotal,
    total,
  };

  return invoice;
};

export const getDashboardSummary = (session: AuthSession): DashboardSummary => {
  const workerInvoices = listInvoices(session);
  return {
    totalInvoices: workerInvoices.length,
    pending: workerInvoices.filter((i) => i.status === "Pending").length,
    approved: workerInvoices.filter((i) => i.status === "Approved").length,
    paid: workerInvoices.filter((i) => i.status === "Paid").length,
  };
};

type ProfileUpdate = Partial<Pick<User, "name" | "email" | "role" | "department">>;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Update the session profile without mutating global demo credentials. */
export const updateWorkerProfile = (user: User, data: ProfileUpdate) => {
  const { id, name, role, department } = { ...user, ...data };
  const email = normalizeEmail(data.email ?? user.email);
  if (![name, role, department].every((value) => value.trim() && value.length <= 60)) return null;
  if (email.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (seedUsers.some((candidate) => candidate.id !== id && normalizeEmail(candidate.email) === email)) {
    return null;
  }
  return { id, name, email, role, department };
};
