import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { STATUS_LABELS } from "@/lib/ai-video/options";
import type { AiVideoGenerationJob } from "@/types/ai-video";

interface GenerationProgressProps {
  job: AiVideoGenerationJob | null;
  elapsedMs: number;
  isPolling: boolean;
  errorMessage: string | null;
  onCancelPolling: () => void;
}

function formatElapsedTime(elapsedMs: number): string {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function GenerationProgress({
  job,
  elapsedMs,
  isPolling,
  errorMessage,
  onCancelPolling,
}: GenerationProgressProps) {
  if (!job && !errorMessage) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="motion-panel grid gap-3 rounded-xl border border-white/10 bg-neutral-950/70 p-4"
    >
      {job ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <Badge tone={job.status === "failed" ? "danger" : "accent"}>
              {STATUS_LABELS[job.status]}
            </Badge>
            <span className="font-mono text-xs text-neutral-500">
              {formatElapsedTime(elapsedMs)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="motion-progress h-full rounded-full bg-lime-300 transition-all"
              style={{ width: `${job.progress}%` }}
            />
          </div>
        </>
      ) : null}

      {errorMessage ? (
        <p className="text-sm leading-5 text-amber-100">{errorMessage}</p>
      ) : null}

      {isPolling ? (
        <Button type="button" variant="ghost" onClick={onCancelPolling}>
          Cancelar seguimiento
        </Button>
      ) : null}
    </div>
  );
}
