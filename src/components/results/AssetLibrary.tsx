import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  MODEL_LABELS,
  formatDateTime,
  formatFileSize,
} from "@/lib/ai-video/options";
import type { GenerationHistoryItem } from "@/types/ai-video";

interface AssetLibraryProps {
  items: GenerationHistoryItem[];
  onOpen: (item: GenerationHistoryItem) => void;
  onDelete: (id: string) => void;
}

export function AssetLibrary({ items, onOpen, onDelete }: AssetLibraryProps) {
  const referenceImages = items.filter((item) => item.referenceImageName);
  const generatedVideos = items.filter((item) => item.status === "completed");

  return (
    <div className="motion-soft-enter grid gap-6">
      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">Vídeos generados</h3>
          <Badge tone="neutral">{generatedVideos.length}</Badge>
        </div>
        {generatedVideos.length === 0 ? (
          <p className="motion-panel rounded-lg border border-white/10 bg-white/[0.035] p-4 text-sm text-neutral-400">
            No hay vídeos generados todavía.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {generatedVideos.map((item) => {
              const tags = item.tags ?? [];

              return (
                <article
                  key={item.id}
                  className="motion-card motion-soft-enter rounded-xl border border-white/10 bg-white/[0.035] p-4"
                >
                  <p className="line-clamp-2 text-sm font-medium text-white">
                    {item.prompt}
                  </p>
                  {item.objective ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-400">
                      {item.objective}
                    </p>
                  ) : null}
                  {tags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <Badge key={tag} tone="accent">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                  <p className="mt-2 text-xs text-neutral-500">
                    {MODEL_LABELS[item.model]} · {formatDateTime(item.createdAt)}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button type="button" variant="secondary" onClick={() => onOpen(item)}>
                      Abrir
                    </Button>
                    <Button type="button" variant="danger" onClick={() => onDelete(item.id)}>
                      Eliminar
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">
            Imágenes de referencia
          </h3>
          <Badge tone="neutral">{referenceImages.length}</Badge>
        </div>
        {referenceImages.length === 0 ? (
          <p className="motion-panel rounded-lg border border-white/10 bg-white/[0.035] p-4 text-sm text-neutral-400">
            Las imágenes subidas no se guardan localmente; solo se conserva su
            nombre como metadato.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {referenceImages.map((item) => (
              <article
                key={`${item.id}-${item.referenceImageName}`}
                className="motion-card motion-soft-enter rounded-xl border border-white/10 bg-white/[0.035] p-4"
              >
                <p className="truncate text-sm font-medium text-white">
                  {item.referenceImageName}
                </p>
                <p className="mt-2 text-xs text-neutral-500">
                  {item.referenceImageSize
                    ? formatFileSize(item.referenceImageSize)
                    : "Tamaño no disponible"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
