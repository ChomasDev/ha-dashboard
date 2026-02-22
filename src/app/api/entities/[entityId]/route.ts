import { NextRequest, NextResponse } from "next/server";
import { getHAClient } from "@/lib/ha-client";

export async function GET(
  _req: NextRequest,
  { params }: { params: { entityId: string } }
) {
  try {
    const ha = getHAClient();
    const entity = await ha.getState(params.entityId);
    return NextResponse.json(entity);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
