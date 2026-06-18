import type {
  AiVideoAspectRatio,
  AiVideoGenerationMode,
  AiVideoModel,
  AiVideoSeconds,
  AiVideoSize,
  AiVideoStatus,
} from "@/types/ai-video";

export const GENERATION_MODE_LABELS: Record<AiVideoGenerationMode, string> = {
  "text-to-video": "Texto a vídeo",
  "image-to-video": "Imagen a vídeo",
};

export const MODEL_LABELS: Record<AiVideoModel, string> = {
  "sora-2": "Sora 2",
  "sora-2-pro": "Sora 2 Pro",
};

export const SIZE_OPTIONS: Array<{
  value: AiVideoSize;
  label: string;
  description: string;
}> = [
  {
    value: "720x1280",
    label: "720 × 1280",
    description: "Vertical 9:16",
  },
  {
    value: "1024x1792",
    label: "1024 × 1792",
    description: "Vertical alta",
  },
  {
    value: "1280x720",
    label: "1280 × 720",
    description: "Horizontal 16:9",
  },
  {
    value: "1792x1024",
    label: "1792 × 1024",
    description: "Horizontal alta",
  },
];

export const SECONDS_OPTIONS: Array<{
  value: AiVideoSeconds;
  label: string;
}> = [
  { value: "4", label: "4 s" },
  { value: "8", label: "8 s" },
  { value: "12", label: "12 s" },
];

export const STATUS_LABELS: Record<AiVideoStatus, string> = {
  queued: "En cola",
  in_progress: "Procesando",
  completed: "Completado",
  failed: "Fallido",
};

export function getAspectRatioFromSize(size: AiVideoSize): AiVideoAspectRatio {
  return size === "720x1280" || size === "1024x1792" ? "9:16" : "16:9";
}

export function getSizeForAspectRatio(
  aspectRatio: AiVideoAspectRatio,
): AiVideoSize {
  return aspectRatio === "9:16" ? "720x1280" : "1280x720";
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 KB";
  }

  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function isTerminalStatus(status: AiVideoStatus): boolean {
  return status === "completed" || status === "failed";
}
