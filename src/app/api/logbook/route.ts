import { NextRequest, NextResponse } from "next/server";
import { getHAClient } from "@/lib/ha-client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const hours = parseInt(searchParams.get("hours") ?? "6", 10);
  const entityId = searchParams.get("entity") ?? undefined;

  try {
    const ha = getHAClient();
    const entries = await ha.getLogbook(hours, entityId);
    return NextResponse.json(entries);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
