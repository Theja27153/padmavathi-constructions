import { NextResponse } from "next/server";
import { getSession, persistSession } from "@/lib/auth";
import { readJson } from "@/lib/http";
import { createInvoice, listInvoices, validateInvoiceInput, MAX_CREATED_INVOICES } from "@/lib/mock-db";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const invoices = listInvoices(session);
  return NextResponse.json({ invoices });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = await readJson(request);
  if (!payload) {
    return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
  }

  const result = validateInvoiceInput(payload);
  if (!result.ok) {
    return NextResponse.json({ message: result.error }, { status: 400 });
  }

  if (session.createdInvoices.length >= MAX_CREATED_INVOICES) {
    return NextResponse.json({ message: "Demo limit reached. Sign out and start a new session to create more invoices." }, { status: 409 });
  }
  const invoice = createInvoice(session, result.value);
  if (!await persistSession({ ...session, createdInvoices: [invoice, ...session.createdInvoices] })) {
    return NextResponse.json({ message: "Demo session storage is full. Try fewer or shorter line items." }, { status: 409 });
  }
  return NextResponse.json({ invoice }, { status: 201 });
}
