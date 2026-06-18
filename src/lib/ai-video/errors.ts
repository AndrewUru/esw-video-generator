import {
  APIConnectionTimeoutError,
  APIError,
  AuthenticationError,
  BadRequestError,
  NotFoundError,
  PermissionDeniedError,
  RateLimitError,
  UnprocessableEntityError,
} from "openai/error";
import type { AiVideoApiError } from "@/types/ai-video";

export type AiVideoErrorCode =
  | "missing_api_key"
  | "invalid_request"
  | "authentication"
  | "billing"
  | "rate_limit"
  | "model_unavailable"
  | "content_rejected"
  | "not_found"
  | "not_ready"
  | "provider_timeout"
  | "provider_error";

export class AiVideoProviderError extends Error {
  readonly code: AiVideoErrorCode;
  readonly statusCode: number;

  constructor(code: AiVideoErrorCode, message: string, statusCode: number) {
    super(message);
    this.name = "AiVideoProviderError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

function errorSignals(error: APIError): string {
  return [error.code, error.type, error.message]
    .filter((value): value is string => typeof value === "string")
    .join(" ")
    .toLowerCase();
}

function hasAnySignal(value: string, signals: string[]): boolean {
  return signals.some((signal) => value.includes(signal));
}

export function mapUnknownError(error: unknown): AiVideoProviderError {
  if (error instanceof AiVideoProviderError) {
    return error;
  }

  if (error instanceof APIConnectionTimeoutError) {
    return new AiVideoProviderError(
      "provider_timeout",
      "El proveedor tardó demasiado en responder. Inténtalo de nuevo en unos minutos.",
      504,
    );
  }

  if (error instanceof AuthenticationError) {
    return new AiVideoProviderError(
      "authentication",
      "No se pudo autenticar con OpenAI. Revisa la clave configurada en el servidor.",
      401,
    );
  }

  if (error instanceof RateLimitError) {
    return new AiVideoProviderError(
      "rate_limit",
      "Se alcanzó el límite de uso. Espera unos minutos antes de intentarlo de nuevo.",
      429,
    );
  }

  if (error instanceof NotFoundError) {
    return new AiVideoProviderError(
      "not_found",
      "No se encontró el vídeo solicitado.",
      404,
    );
  }

  if (
    error instanceof BadRequestError ||
    error instanceof UnprocessableEntityError
  ) {
    const signals = errorSignals(error);

    if (
      hasAnySignal(signals, [
        "content",
        "policy",
        "moderation",
        "safety",
        "rejected",
      ])
    ) {
      return new AiVideoProviderError(
        "content_rejected",
        "El proveedor rechazó esta solicitud por sus políticas de contenido.",
        400,
      );
    }

    if (hasAnySignal(signals, ["model", "unsupported", "not available"])) {
      return new AiVideoProviderError(
        "model_unavailable",
        "El modelo seleccionado no está disponible para esta cuenta o solicitud.",
        400,
      );
    }

    return new AiVideoProviderError(
      "invalid_request",
      "La solicitud no es válida. Revisa el prompt, formato y duración.",
      400,
    );
  }

  if (error instanceof PermissionDeniedError) {
    const signals = errorSignals(error);

    if (
      hasAnySignal(signals, [
        "billing",
        "balance",
        "quota",
        "insufficient",
        "credits",
      ])
    ) {
      return new AiVideoProviderError(
        "billing",
        "No se pudo generar el vídeo por saldo, facturación o cuota insuficiente.",
        402,
      );
    }

    return new AiVideoProviderError(
      "model_unavailable",
      "La cuenta no tiene acceso al modelo seleccionado.",
      403,
    );
  }

  if (error instanceof APIError) {
    const signals = errorSignals(error);

    if (
      error.status === 402 ||
      hasAnySignal(signals, ["billing", "balance", "quota", "insufficient"])
    ) {
      return new AiVideoProviderError(
        "billing",
        "No se pudo generar el vídeo por saldo, facturación o cuota insuficiente.",
        402,
      );
    }
  }

  return new AiVideoProviderError(
    "provider_error",
    "No se pudo completar la operación con el proveedor de vídeo.",
    502,
  );
}

export function toAiVideoApiError(
  error: AiVideoProviderError,
): AiVideoApiError {
  return {
    error: error.message,
    code: error.code,
  };
}
