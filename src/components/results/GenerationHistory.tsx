import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  MODEL_LABELS,
  STATUS_LABELS,
  formatDateTime,
} from "@/lib/ai-video/options";
import { cx } from "@/lib/classnames";
import type { GenerationHistoryItem } from "@/types/ai-video";

interface GenerationHistoryProps {
  items: GenerationHistoryItem[];
  activeId: string | null;
  onOpen: (item: GenerationHistoryItem) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onCreateVariation: (item: GenerationHistoryItem) => void;
}

export function GenerationHistory({
  items,
  activeId,
  onOpen,
  onDelete,
  onToggleFavorite,
  onCreateVariation,
}: GenerationHistoryProps) {
  if (items.length === 0) {
    return (
      <div className="motion-panel rounded-xl border border-white/10 bg-white/[0.035] p-5 text-sm text-neutral-400">
        El historial aparecerá cuando generes tu primer vídeo.
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {items.map((item) => {
        const tags = item.tags ?? [];

        return (
          <article
            key={item.id}
            className={cx(
              "motion-card motion-soft-enter rounded-xl border bg-white/[0.035] p-3",
              item.id === activeId
                ? "border-lime-300/40"
                : "border-white/10 hover:border-white/20",
            )}
          >
            <button
              className="grid w-full gap-2 text-left"
              type="button"
              onClick={() => onOpen(item)}
            >
              <span className="line-clamp-2 text-sm font-medium leading-5 text-white">
                {item.prompt}
              </span>
              {item.objective ? (
                <span className="line-clamp-2 text-xs leading-5 text-neutral-400">
                  {item.objective}
                </span>
              ) : null}
              {tags.length > 0 ? (
                <span className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Badge key={tag} tone="accent">
                      {tag}
                    </Badge>
                  ))}
                </span>
              ) : null}
              <span className="flex flex-wrap items-center gap-2">
                <Badge tone={item.status === "failed" ? "danger" : "neutral"}>
                  {STATUS_LABELS[item.status]}
                </Badge>
                <span className="text-xs text-neutral-500">
                  {MODEL_LABELS[item.model]} · {item.seconds}s ·{" "}
                  {formatDateTime(item.createdAt)}
                </span>
              </span>
            </button>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onToggleFavorite(item.id)}
              >
                {item.favorite ? "Favorito" : "Favorito"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onCreateVariation(item)}
              >
                Variación
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => onDelete(item.id)}
              >
                Eliminar
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
