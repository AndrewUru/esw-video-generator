import { NextResponse } from "next/server";
import { getAiVideoAvailability } from "@/lib/ai-video/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export function GET(): NextResponse {
  return NextResponse.json(getAiVideoAvailability(), {
    headers: NO_STORE_HEADERS,
  });
}
