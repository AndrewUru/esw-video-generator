"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isTerminalStatus } from "@/lib/ai-video/options";
import type {
  AiVideoApiError,
  AiVideoStatus,
  AiVideoStatusResponse,
} from "@/types/ai-video";

const POLL_INTERVAL_MS = 6_000;
const MAX_POLLING_MS = 10 * 60 * 1000;

interface UseGenerationPollingOptions {
  onStatus: (status: AiVideoStatusResponse) => void;
  onError: (message: string) => void;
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

function isStatusResponse(value: unknown): value is AiVideoStatusResponse {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isAiVideoStatus(value.status) &&
    typeof value.progress === "number" &&
    (typeof value.error === "string" || typeof value.error === "undefined")
  );
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

export function useGenerationPolling({
  onStatus,
  onError,
}: UseGenerationPollingOptions) {
  const [isPolling, setIsPolling] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const activeJobIdRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const stopPolling = useCallback(() => {
    clearTimer();
    setIsPolling(false);
    activeJobIdRef.current = null;
    inFlightRef.current = false;
  }, [clearTimer]);

  const pollStatus = useCallback(async () => {
    const jobId = activeJobIdRef.current;
    const startedAt = startedAtRef.current;

    if (!jobId || !startedAt || inFlightRef.current) {
      return;
    }

    const nextElapsedMs = Date.now() - startedAt;
    setElapsedMs(nextElapsedMs);

    if (nextElapsedMs > MAX_POLLING_MS) {
      onError(
        "Se detuvo el seguimiento porque la generación tardó demasiado. Puedes consultar el historial más tarde.",
      );
      stopPolling();
      return;
    }

    inFlightRef.current = true;

    try {
      const response = await fetch(`/api/ai-video/status/${jobId}`, {
        cache: "no-store",
      });
      const payload = await readJson(response);

      if (!response.ok) {
        throw new Error(
          isApiError(payload)
            ? payload.error
            : "No se pudo consultar el estado del vídeo.",
        );
      }

      if (!isStatusResponse(payload)) {
        throw new Error("La respuesta de estado no es válida.");
      }

      onStatus(payload);

      if (isTerminalStatus(payload.status)) {
        stopPolling();
      }
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "No se pudo consultar el estado del vídeo.",
      );
      stopPolling();
    } finally {
      inFlightRef.current = false;
    }
  }, [onError, onStatus, stopPolling]);

  const startPolling = useCallback(
    (jobId: string) => {
      clearTimer();
      activeJobIdRef.current = jobId;
      startedAtRef.current = Date.now();
      inFlightRef.current = false;
      setElapsedMs(0);
      setIsPolling(true);
      void pollStatus();
      intervalRef.current = window.setInterval(() => {
        void pollStatus();
      }, POLL_INTERVAL_MS);
    },
    [clearTimer, pollStatus],
  );

  const cancelPolling = useCallback(() => {
    stopPolling();
    onError(
      "Seguimiento local cancelado. La generación puede continuar en el proveedor si el trabajo ya se inició.",
    );
  }, [onError, stopPolling]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return {
    isPolling,
    elapsedMs,
    startPolling,
    stopPolling,
    cancelPolling,
  };
}
