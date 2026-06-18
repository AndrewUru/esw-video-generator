import { NextResponse } from "next/server";
import { retrieveAiVideo } from "@/lib/ai-video/provider";
import { aiVideoIdSchema, getValidationMessage } from "@/lib/ai-video/schemas";
import {
  AiVideoProviderError,
  mapUnknownError,
  toAiVideoApiError,
} from "@/lib/ai-video/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

function jsonError(error: AiVideoProviderError): NextResponse {
  return NextResponse.json(toAiVideoApiError(error), {
    status: error.statusCode,
    headers: NO_STORE_HEADERS,
  });
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const parsedId = aiVideoIdSchema.safeParse(id);

    if (!parsedId.success) {
      return jsonError(
        new AiVideoProviderError(
          "invalid_request",
          getValidationMessage(parsedId.error),
          400,
        ),
      );
    }

    const job = await retrieveAiVideo(parsedId.data);

    return NextResponse.json(
      {
        id: job.id,
        status: job.status,
        progress: job.progress,
        ...(job.error ? { error: job.error } : {}),
      },
      {
        headers: NO_STORE_HEADERS,
      },
    );
  } catch (error) {
    return jsonError(mapUnknownError(error));
  }
}
