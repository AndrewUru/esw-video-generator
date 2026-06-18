import OpenAI from "openai";
import { toFile } from "openai/uploads";
import type {
  Video,
  VideoCreateParams,
  VideoModel,
  VideoSeconds,
  VideoSize,
} from "openai/resources/videos";
import {
  isAiVideoGenerationMode,
  isAiVideoModel,
  isAiVideoSeconds,
  isAiVideoSize,
} from "@/lib/ai-video/schemas";
import type {
  AiVideoGenerationInput,
  AiVideoGenerationJob,
  AiVideoGenerationMode,
  AiVideoModel,
  AiVideoSeconds,
  AiVideoSize,
} from "@/types/ai-video";
import { AiVideoProviderError, mapUnknownError } from "./errors";

let openAiClient: OpenAI | null = null;

function getOpenAiClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new AiVideoProviderError(
      "missing_api_key",
      "Configura OPENAI_API_KEY en .env.local para activar la generación.",
      503,
    );
  }

  openAiClient ??= new OpenAI({ apiKey });
  return openAiClient;
}

function normalizeProgress(progress: number): number {
  if (!Number.isFinite(progress)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(progress)));
}

function normalizeMode(value: string | undefined): AiVideoGenerationMode {
  return isAiVideoGenerationMode(value) ? value : "text-to-video";
}

function normalizeModel(model: string): AiVideoModel {
  return isAiVideoModel(model) ? model : "sora-2";
}

function normalizeSize(size: string): AiVideoSize {
  return isAiVideoSize(size) ? size : "720x1280";
}

function normalizeSeconds(seconds: string): AiVideoSeconds {
  return isAiVideoSeconds(seconds) ? seconds : "4";
}

function mapVideo(
  video: Video,
  fallback?: Partial<AiVideoGenerationInput>,
): AiVideoGenerationJob {
  return {
    id: video.id,
    status: video.status,
    progress: normalizeProgress(video.progress),
    mode: normalizeMode(fallback?.mode),
    model: normalizeModel(video.model),
    size: normalizeSize(video.size),
    seconds: normalizeSeconds(video.seconds),
    error: video.error?.message,
  };
}

async function createInputReference(
  referenceImage: File,
): Promise<NonNullable<VideoCreateParams["input_reference"]>> {
  const imageBytes = await referenceImage.arrayBuffer();

  return toFile(imageBytes, referenceImage.name || "reference-image", {
    type: referenceImage.type,
  });
}

export async function createOpenAiVideo(
  input: AiVideoGenerationInput,
): Promise<AiVideoGenerationJob> {
  try {
    const openai = getOpenAiClient();
    const params: VideoCreateParams = {
      model: input.model as VideoModel,
      prompt: input.prompt,
      seconds: input.seconds as VideoSeconds,
      size: input.size as VideoSize,
    };

    if (input.mode === "image-to-video" && input.referenceImage) {
      params.input_reference = await createInputReference(input.referenceImage);
    }

    const video = await openai.videos.create(params);
    return mapVideo(video, input);
  } catch (error) {
    throw mapUnknownError(error);
  }
}

export async function retrieveOpenAiVideo(
  id: string,
): Promise<AiVideoGenerationJob> {
  try {
    const openai = getOpenAiClient();
    return mapVideo(await openai.videos.retrieve(id));
  } catch (error) {
    throw mapUnknownError(error);
  }
}

export async function downloadOpenAiVideoContent(id: string): Promise<Response> {
  try {
    const openai = getOpenAiClient();
    return await openai.videos.downloadContent(id, { variant: "video" });
  } catch (error) {
    throw mapUnknownError(error);
  }
}
