import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export function GET(): NextResponse {
  return NextResponse.json(
    {
      items: [],
      message:
        "El historial del MVP se guarda como metadatos locales en el navegador.",
    },
    {
      headers: NO_STORE_HEADERS,
    },
  );
}
