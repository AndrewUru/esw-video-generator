import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import {
  downloadAiVideoContent,
  isAiVideoMockMode,
  retrieveAiVideo,
} from "@/lib/ai-video/provider";
import { aiVideoIdSchema, getValidationMessage } from "@/lib/ai-video/schemas";
import {
  AiVideoProviderError,
  mapUnknownError,
  toAiVideoApiError,
} from "@/lib/ai-video/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
};

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

function videoHeaders(id: string, contentLength?: number): Headers {
  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Content-Disposition": `inline; filename="esw-ai-video-${id}.mp4"`,
    ...NO_STORE_HEADERS,
  });

  if (typeof contentLength === "number") {
    headers.set("Content-Length", contentLength.toString());
  }

  return headers;
}

function jsonError(error: AiVideoProviderError): Response {
  return Response.json(toAiVideoApiError(error), {
    status: error.statusCode,
    headers: NO_STORE_HEADERS,
  });
}

async function streamMockVideo(id: string): Promise<Response> {
  const filePath = path.join(
    process.cwd(),
    "public",
    "demo",
    "mock-ai-video.mp4",
  );
  const fileStat = await stat(filePath);
  const nodeStream = createReadStream(filePath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

  return new Response(webStream, {
    headers: videoHeaders(id, fileStat.size),
  });
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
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

    if (job.status === "failed") {
      throw new AiVideoProviderError(
        "provider_error",
        job.error ?? "La generación del vídeo falló.",
        409,
      );
    }

    if (job.status !== "completed") {
      throw new AiVideoProviderError(
        "not_ready",
        "El vídeo todavía no está listo para descargarse.",
        409,
      );
    }

    if (isAiVideoMockMode()) {
      return await streamMockVideo(parsedId.data);
    }

    const providerResponse = await downloadAiVideoContent(parsedId.data);

    if (!providerResponse.body) {
      throw new AiVideoProviderError(
        "provider_error",
        "OpenAI no devolvió contenido de vídeo descargable.",
        502,
      );
    }

    const contentLength = providerResponse.headers.get("content-length");
    const parsedLength = contentLength ? Number(contentLength) : undefined;

    return new Response(providerResponse.body, {
      headers: videoHeaders(
        parsedId.data,
        Number.isFinite(parsedLength) ? parsedLength : undefined,
      ),
    });
  } catch (error) {
    return jsonError(mapUnknownError(error));
  }
}
