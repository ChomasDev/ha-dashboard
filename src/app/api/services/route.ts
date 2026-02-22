import { NextRequest, NextResponse } from "next/server";
import { getHAClient } from "@/lib/ha-client";
import type { ServiceCallPayload } from "@/types/home-assistant";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ServiceCallPayload;

    if (!body.domain || !body.service) {
      return NextResponse.json(
        { error: "Missing required fields: domain, service" },
        { status: 400 }
      );
    }

    const ha = getHAClient();
    const result = await ha.callService(body);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
