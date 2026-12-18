import { NextResponse } from "next/server";
import { readJson } from "@/lib/http";

export async function POST(request: Request) {
  const body = await readJson<{ demo?: unknown; serviceId?: unknown }>(request);
  if (!body || body.demo !== true || typeof body.serviceId !== "string") {
    return NextResponse.json({ message: "Only demo requests are accepted." }, { status: 400 });
  }
  // Demo only: in production, forward to a CRM or ticketing system.
  return NextResponse.json({ success: true, message: "Demo enquiry accepted. No message was sent." });
}
