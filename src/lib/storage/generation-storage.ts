import type {
  AiVideoGenerationMode,
  AiVideoModel,
  AiVideoSeconds,
  AiVideoSize,
  AiVideoStatus,
  GenerationHistoryItem,
  GenerationPreferences,
} from "@/types/ai-video";
import { formatTagInput, normalizeObjective, parseTagInput } from "@/lib/ai-video/metadata";

const HISTORY_STORAGE_KEY = "esw-ai-video-history-v1";
const PREFERENCES_STORAGE_KEY = "esw-ai-video-preferences-v1";
const MAX_HISTORY_ITEMS = 50;
const MAX_PROMPT_HISTORY_ITEMS = 12;

const DEFAULT_PREFERENCES: GenerationPreferences = {
  mode: "text-to-video",
  model: "sora-2",
  size: "720x1280",
  seconds: "4",
  promptHistory: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAiVideoGenerationMode(value: unknown): value is AiVideoGenerationMode {
  return value === "text-to-video" || value === "image-to-video";
}

function isAiVideoModel(value: unknown): value is AiVideoModel {
  return value === "sora-2" || value === "sora-2-pro";
}

function isAiVideoStatus(value: unknown): value is AiVideoStatus {
  return (
    value === "queued" ||
    value === "in_progress" ||
    value === "completed" ||
    value === "failed"
  );
}

function isAiVideoSize(value: unknown): value is AiVideoSize {
  return (
    value === "720x1280" ||
    value === "1280x720" ||
    value === "1024x1792" ||
    value === "1792x1024"
  );
}

function isAiVideoSeconds(value: unknown): value is AiVideoSeconds {
  return value === "4" || value === "8" || value === "12";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isOptionalString(value: unknown): value is string | undefined {
  return typeof value === "string" || typeof value === "undefined";
}

function aspectRatioFromSize(size: AiVideoSize): "9:16" | "16:9" {
  return size === "720x1280" || size === "1024x1792" ? "9:16" : "16:9";
}

function isHistoryItem(value: unknown): value is GenerationHistoryItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.providerJobId === "string" &&
    isAiVideoGenerationMode(value.mode) &&
    typeof value.prompt === "string" &&
    isAiVideoModel(value.model) &&
    isAiVideoStatus(value.status) &&
    typeof value.progress === "number" &&
    Number.isFinite(value.progress) &&
    isAiVideoSize(value.size) &&
    (value.aspectRatio === "9:16" || value.aspectRatio === "16:9") &&
    isAiVideoSeconds(value.seconds) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    isOptionalString(value.completedAt) &&
    isOptionalString(value.outputUrl) &&
    typeof value.favorite === "boolean" &&
    typeof value.mockMode === "boolean" &&
    isOptionalString(value.objective) &&
    (isStringArray(value.tags) || typeof value.tags === "undefined") &&
    isOptionalString(value.referenceImageName) &&
    (typeof value.referenceImageSize === "number" ||
      typeof value.referenceImageSize === "undefined") &&
    isOptionalString(value.error)
  );
}

function isPreferences(value: unknown): value is GenerationPreferences {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isAiVideoGenerationMode(value.mode) &&
    isAiVideoModel(value.model) &&
    isAiVideoSize(value.size) &&
    isAiVideoSeconds(value.seconds) &&
    isOptionalString(value.draftPrompt) &&
    isOptionalString(value.draftObjective) &&
    isOptionalString(value.draftTagInput) &&
    isStringArray(value.promptHistory)
  );
}

function readJson(key: string): unknown {
  if (typeof window === "undefined") {
    return null;
  }

  const rawValue = window.localStorage.getItem(key);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as unknown;
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function discardLegacyEditorStorage(): void {
  if (typeof window === "undefined") {
    return;
  }

  for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
    const key = window.localStorage.key(index);

    if (!key) {
      continue;
    }

    const normalizedKey = key.toLowerCase();

    if (
      normalizedKey.includes("project") &&
      normalizedKey.includes("generator")
    ) {
      window.localStorage.removeItem(key);
    }
  }
}

export function loadGenerationHistory(): GenerationHistoryItem[] {
  discardLegacyEditorStorage();
  const parsedValue = readJson(HISTORY_STORAGE_KEY);

  if (!Array.isArray(parsedValue)) {
    return [];
  }

  return parsedValue
    .filter(isHistoryItem)
    .map((item) => ({
      ...item,
      aspectRatio: item.aspectRatio ?? aspectRatioFromSize(item.size),
      objective: normalizeObjective(item.objective),
      tags: parseTagInput(item.tags?.join(", ")),
    }))
    .slice(0, MAX_HISTORY_ITEMS);
}

export function saveGenerationHistory(items: GenerationHistoryItem[]): void {
  writeJson(HISTORY_STORAGE_KEY, items.slice(0, MAX_HISTORY_ITEMS));
}

export function loadGenerationPreferences(): GenerationPreferences {
  const parsedValue = readJson(PREFERENCES_STORAGE_KEY);

  if (!isPreferences(parsedValue)) {
    return DEFAULT_PREFERENCES;
  }

  return {
    ...DEFAULT_PREFERENCES,
    ...parsedValue,
    draftPrompt: parsedValue.draftPrompt,
    draftObjective: normalizeObjective(parsedValue.draftObjective),
    draftTagInput: formatTagInput(parseTagInput(parsedValue.draftTagInput)),
    promptHistory: parsedValue.promptHistory.slice(0, MAX_PROMPT_HISTORY_ITEMS),
  };
}

export function saveGenerationPreferences(
  preferences: GenerationPreferences,
): void {
  writeJson(PREFERENCES_STORAGE_KEY, {
    ...preferences,
    draftPrompt: preferences.draftPrompt,
    draftObjective: normalizeObjective(preferences.draftObjective),
    draftTagInput: formatTagInput(parseTagInput(preferences.draftTagInput)),
    promptHistory: preferences.promptHistory.slice(0, MAX_PROMPT_HISTORY_ITEMS),
  });
}

export function getDefaultGenerationPreferences(): GenerationPreferences {
  return DEFAULT_PREFERENCES;
}
