import { NextResponse } from "next/server";
import { readJson } from "@/lib/http";

export async function POST(request: Request) {
  const body = await readJson<{ demo?: unknown; positionId?: unknown }>(request);
  if (!body || body.demo !== true || typeof body.positionId !== "string") {
    return NextResponse.json({ message: "Only demo requests are accepted." }, { status: 400 });
  }
  return NextResponse.json({
    success: true,
    message: "Demo application accepted. No application was sent.",
  });
}
