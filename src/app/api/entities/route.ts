import { NextRequest, NextResponse } from "next/server";
import { getHAClient } from "@/lib/ha-client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get("domain");

  try {
    const ha = getHAClient();
    const entities = domain
      ? await ha.getStatesByDomain(domain)
      : await ha.getStates();
    return NextResponse.json(entities);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
