"use client";

import { useRef } from "react";
import { Badge } from "@/components/ui/Badge";
import { ResultActions } from "@/components/results/ResultActions";
import { VideoPlayer } from "@/components/results/VideoPlayer";
import {
  MODEL_LABELS,
  STATUS_LABELS,
  formatDateTime,
} from "@/lib/ai-video/options";
import type { GenerationHistoryItem } from "@/types/ai-video";

interface VideoResultCardProps {
  item: GenerationHistoryItem;
  canRegenerate: boolean;
  onToggleFavorite: (id: string) => void;
  onCopyPrompt: (prompt: string) => void;
  onRegenerate: () => void;
  onCreateVariation: (item: GenerationHistoryItem) => void;
  onDelete: (id: string) => void;
}

export function VideoResultCard({
  item,
  canRegenerate,
  onToggleFavorite,
  onCopyPrompt,
  onRegenerate,
  onCreateVariation,
  onDelete,
}: VideoResultCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVertical = item.aspectRatio === "9:16";
  const tags = item.tags ?? [];

  const openFullscreen = () => {
    void videoRef.current?.requestFullscreen();
  };

  return (
    <div className="motion-soft-enter grid min-h-0 gap-5">
      <div className="motion-panel grid min-h-[360px] place-items-center rounded-xl border border-white/10 bg-black p-3 md:min-h-[520px]">
        {item.outputUrl ? (
          <div
            className={
              isVertical
                ? "h-[min(70vh,720px)] aspect-[9/16]"
                : "w-full max-w-5xl aspect-video"
            }
          >
            <VideoPlayer
              ref={videoRef}
              src={item.outputUrl}
              title={item.prompt}
            />
          </div>
        ) : (
          <div className="text-sm text-neutral-500">Vídeo no disponible.</div>
        )}
      </div>

      <div className="motion-card grid gap-4 rounded-xl border border-white/10 bg-white/[0.035] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={item.status === "completed" ? "success" : "neutral"}>
            {STATUS_LABELS[item.status]}
          </Badge>
          {item.mockMode ? <Badge tone="warning">Mock mode</Badge> : null}
          {item.favorite ? <Badge tone="accent">Favorito</Badge> : null}
        </div>
        <p className="text-sm leading-6 text-neutral-200">{item.prompt}</p>
        {item.objective || tags.length > 0 ? (
          <div className="grid gap-3 rounded-lg border border-white/10 bg-neutral-950/60 p-3">
            {item.objective ? (
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-neutral-600">
                  Objetivo
                </p>
                <p className="mt-1 text-sm leading-6 text-neutral-200">
                  {item.objective}
                </p>
              </div>
            ) : null}
            {tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} tone="accent">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        <dl className="grid gap-3 text-sm text-neutral-400 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-neutral-600">
              Modelo
            </dt>
            <dd className="mt-1 text-white">{MODEL_LABELS[item.model]}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-neutral-600">
              Duración
            </dt>
            <dd className="mt-1 text-white">{item.seconds} s</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-neutral-600">
              Formato
            </dt>
            <dd className="mt-1 text-white">{item.aspectRatio}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.14em] text-neutral-600">
              Fecha
            </dt>
            <dd className="mt-1 text-white">{formatDateTime(item.createdAt)}</dd>
          </div>
        </dl>
        <ResultActions
          canRegenerate={canRegenerate}
          item={item}
          onCreateVariation={onCreateVariation}
          onCopyPrompt={onCopyPrompt}
          onDelete={onDelete}
          onOpenFullscreen={openFullscreen}
          onRegenerate={onRegenerate}
          onToggleFavorite={onToggleFavorite}
        />
      </div>
    </div>
  );
}
