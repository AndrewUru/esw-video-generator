export type AiVideoModel = "sora-2" | "sora-2-pro";
export type AiVideoStatus = "queued" | "in_progress" | "completed" | "failed";
export type AiVideoSize =
  | "720x1280"
  | "1280x720"
  | "1024x1792"
  | "1792x1024";
export type AiVideoSeconds = "4" | "8" | "12";
export type AiVideoGenerationMode = "text-to-video" | "image-to-video";
export type AiVideoAspectRatio = "9:16" | "16:9";
export type AiVideoUiState =
  | "idle"
  | "submitting"
  | "queued"
  | "in_progress"
  | "completed"
  | "failed";

export interface AiVideoGenerationRequest {
  mode: AiVideoGenerationMode;
  prompt: string;
  model: AiVideoModel;
  size: AiVideoSize;
  seconds: AiVideoSeconds;
}

export interface AiVideoGenerationInput extends AiVideoGenerationRequest {
  objective?: string;
  tags?: string[];
  referenceImage?: File;
  referenceImageName?: string;
  referenceImageSize?: number;
}

export interface AiVideoGenerationJob {
  id: string;
  status: AiVideoStatus;
  progress: number;
  mode: AiVideoGenerationMode;
  model: AiVideoModel;
  size: AiVideoSize;
  seconds: AiVideoSeconds;
  error?: string;
}

export interface AiVideoStatusResponse {
  id: string;
  status: AiVideoStatus;
  progress: number;
  error?: string;
}

export interface AiVideoAvailability {
  enabled: boolean;
  mockMode: boolean;
  provider: "openai";
  defaultModel: AiVideoModel;
  supportedModels: AiVideoModel[];
  supportedSizes: AiVideoSize[];
  supportedSeconds: AiVideoSeconds[];
  supportedAspectRatios: AiVideoAspectRatio[];
  imageToVideoSupported: boolean;
  maxPromptChars: number;
  maxImageBytes: number;
  supportedImageMimeTypes: string[];
  message?: string;
  status:
    | "connected"
    | "missing_api_key"
    | "mock_mode"
    | "provider_unavailable"
    | "billing_required";
}

export interface AiVideoApiError {
  error: string;
  code: string;
}

export interface GenerationHistoryItem {
  id: string;
  providerJobId: string;
  mode: AiVideoGenerationMode;
  prompt: string;
  model: AiVideoModel;
  status: AiVideoStatus;
  progress: number;
  size: AiVideoSize;
  aspectRatio: AiVideoAspectRatio;
  seconds: AiVideoSeconds;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  outputUrl?: string;
  favorite: boolean;
  mockMode: boolean;
  objective?: string;
  tags?: string[];
  referenceImageName?: string;
  referenceImageSize?: number;
  error?: string;
}

export interface GenerationPreferences {
  mode: AiVideoGenerationMode;
  model: AiVideoModel;
  size: AiVideoSize;
  seconds: AiVideoSeconds;
  draftPrompt?: string;
  draftObjective?: string;
  draftTagInput?: string;
  promptHistory: string[];
}
