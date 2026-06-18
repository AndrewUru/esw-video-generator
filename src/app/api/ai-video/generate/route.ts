import { NextResponse } from "next/server";
import {
  createAiVideo,
  getAiVideoAvailability,
} from "@/lib/ai-video/provider";
import {
  AI_VIDEO_MAX_IMAGE_BYTES,
  aiVideoGenerationRequestSchema,
  getValidationMessage,
  isSupportedImageMimeType,
} from "@/lib/ai-video/schemas";
import {
  AiVideoProviderError,
  mapUnknownError,
  toAiVideoApiError,
} from "@/lib/ai-video/errors";
import type { AiVideoGenerationInput } from "@/types/ai-video";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_JSON_BODY_BYTES = 16_384;
const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

function jsonError(error: AiVideoProviderError): NextResponse {
  return NextResponse.json(toAiVideoApiError(error), {
    status: error.statusCode,
    headers: NO_STORE_HEADERS,
  });
}

async function readJsonBody(request: Request): Promise<unknown> {
  const rawBody = await request.text();
  const bodyBytes = new TextEncoder().encode(rawBody).byteLength;

  if (bodyBytes > MAX_JSON_BODY_BYTES) {
    throw new AiVideoProviderError(
      "invalid_request",
      "La solicitud es demasiado grande.",
      413,
    );
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    throw new AiVideoProviderError(
      "invalid_request",
      "El cuerpo de la solicitud no es JSON válido.",
      400,
    );
  }
}

function formString(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === "string" ? value : undefined;
}

function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return typeof File !== "undefined" && value instanceof File && value.size > 0;
}

function validateReferenceImage(value: FormDataEntryValue | null): File {
  if (!isUploadedFile(value)) {
    throw new AiVideoProviderError(
      "invalid_request",
      "Sube una imagen de referencia para usar imagen a vídeo.",
      400,
    );
  }

  if (!isSupportedImageMimeType(value.type)) {
    throw new AiVideoProviderError(
      "invalid_request",
      "La imagen debe ser JPEG, PNG o WEBP.",
      400,
    );
  }

  if (value.size > AI_VIDEO_MAX_IMAGE_BYTES) {
    throw new AiVideoProviderError(
      "invalid_request",
      "La imagen supera el tamaño máximo permitido de 8 MB.",
      413,
    );
  }

  return value;
}

async function parseJsonGenerationRequest(
  request: Request,
): Promise<AiVideoGenerationInput> {
  const body = await readJsonBody(request);
  const parsedRequest = aiVideoGenerationRequestSchema.safeParse(body);

  if (!parsedRequest.success) {
    throw new AiVideoProviderError(
      "invalid_request",
      getValidationMessage(parsedRequest.error),
      400,
    );
  }

  if (parsedRequest.data.mode === "image-to-video") {
    throw new AiVideoProviderError(
      "invalid_request",
      "Imagen a vídeo requiere multipart/form-data con una imagen de referencia.",
      400,
    );
  }

  return parsedRequest.data;
}

async function parseMultipartGenerationRequest(
  request: Request,
): Promise<AiVideoGenerationInput> {
  const formData = await request.formData();
  const parsedRequest = aiVideoGenerationRequestSchema.safeParse({
    mode: formString(formData, "mode"),
    prompt: formString(formData, "prompt"),
    model: formString(formData, "model"),
    size: formString(formData, "size"),
    seconds: formString(formData, "seconds"),
  });

  if (!parsedRequest.success) {
    throw new AiVideoProviderError(
      "invalid_request",
      getValidationMessage(parsedRequest.error),
      400,
    );
  }

  if (parsedRequest.data.mode !== "image-to-video") {
    return parsedRequest.data;
  }

  const referenceImage = validateReferenceImage(formData.get("referenceImage"));

  return {
    ...parsedRequest.data,
    referenceImage,
    referenceImageName: referenceImage.name,
    referenceImageSize: referenceImage.size,
  };
}

async function parseGenerationRequest(
  request: Request,
): Promise<AiVideoGenerationInput> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    return parseMultipartGenerationRequest(request);
  }

  return parseJsonGenerationRequest(request);
}

export function GET(): NextResponse {
  return NextResponse.json(getAiVideoAvailability(), {
    headers: NO_STORE_HEADERS,
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  // TODO: production needs authentication, quotas, billing, moderation audit logs,
  // database persistence, object storage, webhook handling, and rate limiting.
  try {
    const input = await parseGenerationRequest(request);
    const job = await createAiVideo(input);

    return NextResponse.json(job, {
      headers: NO_STORE_HEADERS,
    });
  } catch (error) {
    return jsonError(mapUnknownError(error));
  }
}
