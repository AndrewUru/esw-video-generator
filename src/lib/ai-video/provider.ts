import {
  createMockVideo,
  retrieveMockVideo,
} from "@/lib/ai-video/mock-video-provider";
import {
  createOpenAiVideo,
  downloadOpenAiVideoContent,
  retrieveOpenAiVideo,
} from "@/lib/ai-video/openai-video-provider";
import {
  AI_VIDEO_MAX_IMAGE_BYTES,
  AI_VIDEO_MAX_PROMPT_CHARS,
  AI_VIDEO_MODELS,
  AI_VIDEO_SECONDS,
  AI_VIDEO_SIZES,
  AI_VIDEO_SUPPORTED_IMAGE_MIME_TYPES,
  isAiVideoModel,
} from "@/lib/ai-video/schemas";
import type {
  AiVideoAspectRatio,
  AiVideoAvailability,
  AiVideoGenerationInput,
  AiVideoGenerationJob,
  AiVideoModel,
} from "@/types/ai-video";

export function isAiVideoMockMode(): boolean {
  return process.env.AI_VIDEO_MOCK_MODE === "true";
}

function hasOpenAiKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export function getDefaultAiVideoModel(): AiVideoModel {
  const configuredModel = process.env.OPENAI_VIDEO_MODEL;
  return isAiVideoModel(configuredModel) ? configuredModel : AI_VIDEO_MODELS[0];
}

function getBaseAvailability(): Omit<
  AiVideoAvailability,
  "enabled" | "mockMode" | "message" | "status"
> {
  return {
    provider: "openai",
    defaultModel: getDefaultAiVideoModel(),
    supportedModels: [...AI_VIDEO_MODELS],
    supportedSizes: [...AI_VIDEO_SIZES],
    supportedSeconds: [...AI_VIDEO_SECONDS],
    supportedAspectRatios: ["9:16", "16:9"] satisfies AiVideoAspectRatio[],
    imageToVideoSupported: true,
    maxPromptChars: AI_VIDEO_MAX_PROMPT_CHARS,
    maxImageBytes: AI_VIDEO_MAX_IMAGE_BYTES,
    supportedImageMimeTypes: [...AI_VIDEO_SUPPORTED_IMAGE_MIME_TYPES],
  };
}

export function getAiVideoAvailability(): AiVideoAvailability {
  const mockMode = isAiVideoMockMode();
  const base = getBaseAvailability();

  if (mockMode) {
    return {
      ...base,
      enabled: true,
      mockMode,
      status: "mock_mode",
      message: "Modo mock activado. No se usará la API de OpenAI.",
    };
  }

  if (!hasOpenAiKey()) {
    return {
      ...base,
      enabled: false,
      mockMode,
      status: "missing_api_key",
      message: "Configura OPENAI_API_KEY en .env.local para activar la generación.",
    };
  }

  return {
    ...base,
    enabled: true,
    mockMode,
    status: "connected",
  };
}

export async function createAiVideo(
  input: AiVideoGenerationInput,
): Promise<AiVideoGenerationJob> {
  if (isAiVideoMockMode()) {
    return createMockVideo(input);
  }

  return createOpenAiVideo(input);
}

export async function retrieveAiVideo(
  id: string,
): Promise<AiVideoGenerationJob> {
  if (isAiVideoMockMode()) {
    return retrieveMockVideo(id);
  }

  return retrieveOpenAiVideo(id);
}

export async function downloadAiVideoContent(id: string): Promise<Response> {
  return downloadOpenAiVideoContent(id);
}
