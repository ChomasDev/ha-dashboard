import { NextResponse } from "next/server";
import { getHAClient } from "@/lib/ha-client";

export async function GET() {
  try {
    const ha = getHAClient();
    const [alive, config] = await Promise.all([ha.ping(), ha.getConfig()]);
    return NextResponse.json({
      ok: alive,
      location: config.location_name,
      version: config.version,
      timezone: config.time_zone,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 503 });
  }
}
