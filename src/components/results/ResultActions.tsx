"use client";

import { Button } from "@/components/ui/Button";
import type { GenerationHistoryItem } from "@/types/ai-video";

interface ResultActionsProps {
  item: GenerationHistoryItem;
  canRegenerate: boolean;
  onToggleFavorite: (id: string) => void;
  onCopyPrompt: (prompt: string) => void;
  onRegenerate: () => void;
  onCreateVariation: (item: GenerationHistoryItem) => void;
  onDelete: (id: string) => void;
  onOpenFullscreen: () => void;
}

export function ResultActions({
  item,
  canRegenerate,
  onToggleFavorite,
  onCopyPrompt,
  onRegenerate,
  onCreateVariation,
  onDelete,
  onOpenFullscreen,
}: ResultActionsProps) {
  const canDownload = item.status === "completed" && Boolean(item.outputUrl);

  const downloadVideo = () => {
    if (!item.outputUrl) {
      return;
    }

    const link = document.createElement("a");
    link.href = item.outputUrl;
    link.download = `esw-video-${item.providerJobId}.mp4`;
    link.click();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        disabled={!canDownload}
        type="button"
        variant="primary"
        onClick={downloadVideo}
      >
        Descargar MP4
      </Button>
      <Button
        type="button"
        variant={item.favorite ? "secondary" : "ghost"}
        onClick={() => onToggleFavorite(item.id)}
      >
        {item.favorite ? "Favorito" : "Añadir a favoritos"}
      </Button>
      <Button type="button" variant="ghost" onClick={() => onCopyPrompt(item.prompt)}>
        Copiar prompt
      </Button>
      <Button disabled={!canRegenerate} type="button" variant="ghost" onClick={onRegenerate}>
        Volver a generar
      </Button>
      <Button type="button" variant="ghost" onClick={() => onCreateVariation(item)}>
        Crear variación
      </Button>
      <Button
        disabled={!canDownload}
        type="button"
        variant="ghost"
        onClick={onOpenFullscreen}
      >
        Pantalla completa
      </Button>
      <Button type="button" variant="danger" onClick={() => onDelete(item.id)}>
        Eliminar
      </Button>
    </div>
  );
}
