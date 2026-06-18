"use client";

import { EmptyResultState } from "@/components/results/EmptyResultState";
import { GenerationHistory } from "@/components/results/GenerationHistory";
import { VideoResultCard } from "@/components/results/VideoResultCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ThreeStatusScene } from "@/components/ui/ThreeStatusScene";
import type { GenerationHistoryItem } from "@/types/ai-video";

interface ResultWorkspaceProps {
  activeItem: GenerationHistoryItem | null;
  history: GenerationHistoryItem[];
  activeId: string | null;
  canRegenerate: boolean;
  onUsePrompt: (prompt: string) => void;
  onOpenHistoryItem: (item: GenerationHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onCreateVariation: (item: GenerationHistoryItem) => void;
  onCopyPrompt: (prompt: string) => void;
  onRegenerate: () => void;
  onReset: () => void;
}

export function ResultWorkspace({
  activeItem,
  history,
  activeId,
  canRegenerate,
  onUsePrompt,
  onOpenHistoryItem,
  onDeleteHistoryItem,
  onToggleFavorite,
  onCreateVariation,
  onCopyPrompt,
  onRegenerate,
  onReset,
}: ResultWorkspaceProps) {
  const isProcessing =
    activeItem?.status === "queued" || activeItem?.status === "in_progress";

  return (
    <section className="motion-soft-enter grid min-h-0 flex-1 gap-4 overflow-hidden bg-neutral-900 p-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-h-0 overflow-y-auto">
        {!activeItem ? (
          <EmptyResultState onUsePrompt={onUsePrompt} />
        ) : isProcessing ? (
          <div className="motion-panel relative isolate grid h-full min-h-[520px] overflow-hidden rounded-xl border border-white/10 bg-neutral-950/70 p-8 text-center">
            <ThreeStatusScene
              className="absolute inset-0 opacity-55 sm:opacity-80 lg:opacity-90"
              variant="processing"
            />
            <div className="relative z-10 m-auto max-w-md">
              <Badge className="mt-6" tone="accent">
                {activeItem.status === "queued" ? "En cola" : "Procesando"}
              </Badge>
              <h2 className="mt-4 text-xl font-semibold text-white">
                Generando vídeo
              </h2>
              <p className="mt-3 text-sm leading-6 text-neutral-400">
                Puedes cancelar el seguimiento local sin cancelar el trabajo del
                proveedor.
              </p>
              <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="motion-progress h-full rounded-full bg-lime-300 transition-all"
                  style={{ width: `${activeItem.progress}%` }}
                />
              </div>
            </div>
          </div>
        ) : activeItem.status === "failed" ? (
          <div className="motion-panel relative isolate grid h-full min-h-[520px] overflow-hidden rounded-xl border border-red-300/20 bg-red-400/10 p-8 text-center">
            <ThreeStatusScene
              className="absolute inset-0 opacity-45 sm:opacity-55 lg:opacity-60"
              variant="failed"
            />
            <div className="relative z-10 m-auto max-w-xl">
              <Badge tone="danger">Fallido</Badge>
              <h2 className="mt-4 text-xl font-semibold text-white">
                No se pudo generar el vídeo
              </h2>
              <p className="mt-3 text-sm leading-6 text-red-100">
                {activeItem.error ?? "El proveedor no devolvió un motivo concreto."}
              </p>
              <div className="mt-6 flex justify-center gap-2">
                <Button disabled={!canRegenerate} type="button" onClick={onRegenerate}>
                  Reintentar
                </Button>
                <Button type="button" variant="ghost" onClick={onReset}>
                  Nuevo prompt
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <VideoResultCard
            canRegenerate={canRegenerate}
            item={activeItem}
            onCreateVariation={onCreateVariation}
            onCopyPrompt={onCopyPrompt}
            onDelete={onDeleteHistoryItem}
            onRegenerate={onRegenerate}
            onToggleFavorite={onToggleFavorite}
          />
        )}
      </div>

      <aside className="hidden min-h-0 overflow-y-auto border-l border-white/10 pl-4 lg:block">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-white">Historial</h2>
          <Badge tone="neutral">{history.length}</Badge>
        </div>
        <GenerationHistory
          activeId={activeId}
          items={history}
          onCreateVariation={onCreateVariation}
          onDelete={onDeleteHistoryItem}
          onOpen={onOpenHistoryItem}
          onToggleFavorite={onToggleFavorite}
        />
      </aside>
    </section>
  );
}
