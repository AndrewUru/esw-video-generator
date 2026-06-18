import { z } from "zod";
import type {
  AiVideoGenerationMode,
  AiVideoGenerationRequest,
  AiVideoModel,
  AiVideoSeconds,
  AiVideoSize,
} from "@/types/ai-video";

export const AI_VIDEO_MODELS = ["sora-2", "sora-2-pro"] as const;
export const AI_VIDEO_SIZES = [
  "720x1280",
  "1280x720",
  "1024x1792",
  "1792x1024",
] as const;
export const AI_VIDEO_SECONDS = ["4", "8", "12"] as const;
export const AI_VIDEO_GENERATION_MODES = [
  "text-to-video",
  "image-to-video",
] as const;
export const AI_VIDEO_SUPPORTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const AI_VIDEO_MAX_PROMPT_CHARS = 1200;
export const AI_VIDEO_MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export const aiVideoGenerationRequestSchema = z.object({
  mode: z.enum(AI_VIDEO_GENERATION_MODES, {
    error: "Selecciona un modo de generación válido.",
  }),
  prompt: z
    .string()
    .trim()
    .min(10, "Escribe un prompt de al menos 10 caracteres.")
    .max(
      AI_VIDEO_MAX_PROMPT_CHARS,
      `El prompt no puede superar ${AI_VIDEO_MAX_PROMPT_CHARS} caracteres.`,
    ),
  model: z.enum(AI_VIDEO_MODELS, {
    error: "Selecciona un modelo de vídeo válido.",
  }),
  size: z.enum(AI_VIDEO_SIZES, {
    error: "Selecciona un formato de vídeo válido.",
  }),
  seconds: z.enum(AI_VIDEO_SECONDS, {
    error: "Selecciona una duración válida.",
  }),
}) satisfies z.ZodType<AiVideoGenerationRequest>;

export const aiVideoIdSchema = z
  .string()
  .trim()
  .min(3, "El identificador del vídeo no es válido.")
  .max(128, "El identificador del vídeo es demasiado largo.")
  .regex(
    /^[A-Za-z0-9_-]+$/,
    "El identificador del vídeo contiene caracteres no permitidos.",
  );

export function isAiVideoGenerationMode(
  value: string | undefined,
): value is AiVideoGenerationMode {
  return AI_VIDEO_GENERATION_MODES.some((mode) => mode === value);
}

export function isAiVideoModel(value: string | undefined): value is AiVideoModel {
  return AI_VIDEO_MODELS.some((model) => model === value);
}

export function isAiVideoSize(value: string): value is AiVideoSize {
  return AI_VIDEO_SIZES.some((size) => size === value);
}

export function isAiVideoSeconds(value: string): value is AiVideoSeconds {
  return AI_VIDEO_SECONDS.some((seconds) => seconds === value);
}

export function isSupportedImageMimeType(value: string): boolean {
  return AI_VIDEO_SUPPORTED_IMAGE_MIME_TYPES.some(
    (mimeType) => mimeType === value,
  );
}

export function getValidationMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "La solicitud no es válida.";
}
