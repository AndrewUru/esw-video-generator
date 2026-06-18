import { Button } from "@/components/ui/Button";
import type { AiVideoAvailability, AiVideoUiState } from "@/types/ai-video";

interface GenerationButtonProps {
  uiState: AiVideoUiState;
  availability: AiVideoAvailability | null;
  disabled: boolean;
  isPolling: boolean;
  onClick: () => void;
}

function buttonLabel(
  uiState: AiVideoUiState,
  availability: AiVideoAvailability | null,
): string {
  if (availability?.enabled === false) {
    return "API no disponible";
  }

  if (uiState === "submitting") {
    return "Iniciando generación";
  }

  if (uiState === "queued") {
    return "En cola";
  }

  if (uiState === "in_progress") {
    return "Generando";
  }

  if (uiState === "failed") {
    return "Reintentar";
  }

  return "Generar vídeo";
}

export function GenerationButton({
  uiState,
  availability,
  disabled,
  isPolling,
  onClick,
}: GenerationButtonProps) {
  return (
    <div className="motion-soft-enter sticky bottom-0 -mx-5 mt-auto border-t border-white/10 bg-neutral-950/95 px-5 py-4 backdrop-blur">
      <div className="mb-3 flex items-center justify-between gap-3 text-xs text-neutral-400">
        <span>Coste estimado</span>
        <span>{availability?.mockMode ? "Demo" : "Según uso de API"}</span>
      </div>
      <Button
        className="w-full"
        disabled={disabled}
        isLoading={uiState === "submitting" || isPolling}
        size="lg"
        type="button"
        variant="primary"
        onClick={onClick}
      >
        {buttonLabel(uiState, availability)}
      </Button>
      <p className="mt-3 text-xs leading-5 text-neutral-500">
        El uso de la API puede generar costes. La generación puede tardar varios
        minutos.
      </p>
    </div>
  );
}
