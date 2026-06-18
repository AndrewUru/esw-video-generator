"use client";

import { useCallback, useMemo, useState } from "react";
import {
  getAspectRatioFromSize,
  isTerminalStatus,
} from "@/lib/ai-video/options";
import { normalizeObjective, parseTagInput } from "@/lib/ai-video/metadata";
import { useGenerationPolling } from "@/hooks/useGenerationPolling";
import type {
  AiVideoApiError,
  AiVideoAvailability,
  AiVideoGenerationInput,
  AiVideoGenerationJob,
  AiVideoStatus,
  AiVideoStatusResponse,
  AiVideoUiState,
  GenerationHistoryItem,
} from "@/types/ai-video";

interface UseVideoGenerationOptions {
  availability: AiVideoAvailability | null;
  upsertHistoryItem: (item: GenerationHistoryItem) => void;
  updateHistoryItem: (
    id: string,
    updater:
      | Partial<GenerationHistoryItem>
      | ((item: GenerationHistoryItem) => GenerationHistoryItem),
  ) => void;
  addPromptToHistory: (prompt: string) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isApiError(value: unknown): value is AiVideoApiError {
  return (
    isRecord(value) &&
    typeof value.error === "string" &&
    typeof value.code === "string"
  );
}

function isAiVideoStatus(value: unknown): value is AiVideoStatus {
  return (
    value === "queued" ||
    value === "in_progress" ||
    value === "completed" ||
    value === "failed"
  );
}

function isVideoJob(value: unknown): value is AiVideoGenerationJob {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isAiVideoStatus(value.status) &&
    typeof value.progress === "number" &&
    (value.mode === "text-to-video" || value.mode === "image-to-video") &&
    (value.model === "sora-2" || value.model === "sora-2-pro") &&
    (value.size === "720x1280" ||
      value.size === "1280x720" ||
      value.size === "1024x1792" ||
      value.size === "1792x1024") &&
    (value.seconds === "4" || value.seconds === "8" || value.seconds === "12")
  );
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

function createRequestBody(input: AiVideoGenerationInput): BodyInit {
  if (input.mode === "image-to-video") {
    const formData = new FormData();
    formData.append("mode", input.mode);
    formData.append("prompt", input.prompt);
    formData.append("model", input.model);
    formData.append("size", input.size);
    formData.append("seconds", input.seconds);

    if (input.referenceImage) {
      formData.append("referenceImage", input.referenceImage);
    }

    return formData;
  }

  return JSON.stringify({
    mode: input.mode,
    prompt: input.prompt,
    model: input.model,
    size: input.size,
    seconds: input.seconds,
  });
}

function createHeaders(input: AiVideoGenerationInput): HeadersInit | undefined {
  return input.mode === "image-to-video"
    ? undefined
    : {
        "Content-Type": "application/json",
      };
}

function createHistoryItem(
  job: AiVideoGenerationJob,
  input: AiVideoGenerationInput,
  mockMode: boolean,
): GenerationHistoryItem {
  const now = new Date().toISOString();
  const completed = job.status === "completed";

  return {
    id: job.id,
    providerJobId: job.id,
    mode: input.mode,
    prompt: input.prompt,
    objective: normalizeObjective(input.objective),
    tags: parseTagInput(input.tags?.join(", ")),
    model: job.model,
    status: job.status,
    progress: job.progress,
    size: job.size,
    aspectRatio: getAspectRatioFromSize(job.size),
    seconds: job.seconds,
    createdAt: now,
    updatedAt: now,
    completedAt: completed ? now : undefined,
    outputUrl: completed ? `/api/ai-video/content/${job.id}` : undefined,
    favorite: false,
    mockMode,
    referenceImageName: input.referenceImageName,
    referenceImageSize: input.referenceImageSize,
    error: job.error,
  };
}

export function useVideoGeneration({
  availability,
  upsertHistoryItem,
  updateHistoryItem,
  addPromptToHistory,
}: UseVideoGenerationOptions) {
  const [uiState, setUiState] = useState<AiVideoUiState>("idle");
  const [activeJob, setActiveJob] = useState<AiVideoGenerationJob | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStatus = useCallback(
    (status: AiVideoStatusResponse) => {
      const now = new Date().toISOString();

      setActiveJob((currentJob) =>
        currentJob
          ? {
              ...currentJob,
              status: status.status,
              progress: status.progress,
              error: status.error,
            }
          : currentJob,
      );
      setUiState(status.status);
      setActiveHistoryId(status.id);

      updateHistoryItem(status.id, (historyItem) => ({
        ...historyItem,
        status: status.status,
        progress: status.progress,
        updatedAt: now,
        completedAt:
          status.status === "completed" ? now : historyItem.completedAt,
        outputUrl:
          status.status === "completed"
            ? `/api/ai-video/content/${status.id}`
            : historyItem.outputUrl,
        error: status.error,
      }));

      if (status.status === "failed") {
        setErrorMessage(status.error ?? "La generación falló.");
      }
    },
    [updateHistoryItem],
  );

  const handlePollingError = useCallback(
    (message: string) => {
      const now = new Date().toISOString();
      setErrorMessage(message);

      if (activeHistoryId) {
        updateHistoryItem(activeHistoryId, {
          updatedAt: now,
          error: message,
        });
      }
    },
    [activeHistoryId, updateHistoryItem],
  );

  const polling = useGenerationPolling({
    onStatus: handleStatus,
    onError: handlePollingError,
  });

  const canGenerate = useMemo(() => {
    return (
      availability?.enabled === true &&
      uiState !== "submitting" &&
      !polling.isPolling
    );
  }, [availability?.enabled, polling.isPolling, uiState]);

  const startGeneration = useCallback(
    async (input: AiVideoGenerationInput) => {
      if (!availability?.enabled) {
        setErrorMessage(
          availability?.message ??
            "La API no está disponible. Configura la clave antes de generar.",
        );
        return;
      }

      if (uiState === "submitting" || polling.isPolling) {
        return;
      }

      setUiState("submitting");
      setErrorMessage(null);

      try {
        const response = await fetch("/api/ai-video/generate", {
          method: "POST",
          headers: createHeaders(input),
          body: createRequestBody(input),
        });
        const payload = await readJson(response);

        if (!response.ok) {
          throw new Error(
            isApiError(payload)
              ? payload.error
              : "No se pudo iniciar la generación.",
          );
        }

        if (!isVideoJob(payload)) {
          throw new Error("La respuesta de generación no es válida.");
        }

        setActiveJob(payload);
        setActiveHistoryId(payload.id);
        setUiState(payload.status);
        addPromptToHistory(input.prompt);
        upsertHistoryItem(
          createHistoryItem(payload, input, availability.mockMode),
        );

        if (payload.status === "failed") {
          setErrorMessage(payload.error ?? "La generación falló.");
          return;
        }

        if (!isTerminalStatus(payload.status)) {
          polling.startPolling(payload.id);
        }
      } catch (error) {
        setUiState("failed");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "No se pudo iniciar la generación.",
        );
      }
    },
    [
      addPromptToHistory,
      availability,
      polling,
      uiState,
      upsertHistoryItem,
    ],
  );

  const openHistoryItem = useCallback((item: GenerationHistoryItem) => {
    setActiveHistoryId(item.id);
    setUiState(item.status);
    setErrorMessage(item.error ?? null);
    setActiveJob({
      id: item.providerJobId,
      status: item.status,
      progress: item.progress,
      mode: item.mode,
      model: item.model,
      size: item.size,
      seconds: item.seconds,
      error: item.error,
    });
  }, []);

  const resetGeneration = useCallback(() => {
    polling.stopPolling();
    setUiState("idle");
    setActiveJob(null);
    setActiveHistoryId(null);
    setErrorMessage(null);
  }, [polling]);

  return {
    uiState,
    activeJob,
    activeHistoryId,
    errorMessage,
    canGenerate,
    isPolling: polling.isPolling,
    elapsedMs: polling.elapsedMs,
    startGeneration,
    cancelPolling: polling.cancelPolling,
    openHistoryItem,
    resetGeneration,
  };
}
