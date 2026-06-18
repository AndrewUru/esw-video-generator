import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import type { AiVideoAvailability } from "@/types/ai-video";

export type MediaFilter = "all" | "videos";
export type ViewMode = "grid" | "list";

interface AppHeaderProps {
  availability: AiVideoAvailability | null;
  mediaFilter: MediaFilter;
  favoriteOnly: boolean;
  allTags: string[];
  tagFilter: string;
  viewMode: ViewMode;
  onMediaFilterChange: (value: MediaFilter) => void;
  onFavoriteOnlyChange: (value: boolean) => void;
  onTagFilterChange: (value: string) => void;
  onViewModeChange: (value: ViewMode) => void;
  onOpenAssets: () => void;
}

function statusBadge(availability: AiVideoAvailability | null) {
  if (!availability) {
    return <Badge tone="neutral">Comprobando</Badge>;
  }

  if (availability.status === "mock_mode") {
    return <Badge tone="warning">Mock mode</Badge>;
  }

  if (availability.status === "missing_api_key") {
    return <Badge tone="warning">Sin API key</Badge>;
  }

  if (availability.status === "connected") {
    return <Badge tone="success">Conectado</Badge>;
  }

  return <Badge tone="danger">No disponible</Badge>;
}

export function AppHeader({
  allTags,
  availability,
  mediaFilter,
  favoriteOnly,
  tagFilter,
  viewMode,
  onMediaFilterChange,
  onFavoriteOnlyChange,
  onTagFilterChange,
  onViewModeChange,
  onOpenAssets,
}: AppHeaderProps) {
  return (
    <header className="flex h-auto shrink-0 flex-col gap-3 border-b border-white/10 bg-neutral-950/95 px-4 py-3 backdrop-blur lg:h-[68px] lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 overflow-x-auto pb-1 lg:overflow-visible lg:pb-0">
        <Tabs
          className="min-w-max"
          compact
          items={[
            { value: "all", label: "Todos" },
            { value: "videos", label: "Vídeos" },
            { value: "images", label: "Imágenes", disabled: true, badge: "Pronto" },
            { value: "audio", label: "Audio", disabled: true, badge: "Pronto" },
          ]}
          label="Recursos generados"
          value={mediaFilter}
          onChange={(nextValue) => onMediaFilterChange(nextValue as MediaFilter)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={favoriteOnly ? "secondary" : "ghost"}
          onClick={() => onFavoriteOnlyChange(!favoriteOnly)}
        >
          Favoritos
        </Button>
        {allTags.length > 0 ? (
          <label className="sr-only" htmlFor="tag-filter">
            Filtrar por tag
          </label>
        ) : null}
        {allTags.length > 0 ? (
          <select
            className="h-10 max-w-44 rounded-lg border border-white/10 bg-neutral-950 px-3 text-sm font-semibold text-white outline-none transition focus:border-lime-300 focus:ring-2 focus:ring-lime-300/20"
            id="tag-filter"
            value={tagFilter}
            onChange={(event) => onTagFilterChange(event.target.value)}
          >
            <option value="">Todos los tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        ) : null}
        <Button
          aria-label="Vista en cuadrícula"
          variant={viewMode === "grid" ? "secondary" : "icon"}
          onClick={() => onViewModeChange("grid")}
        >
          ▦
        </Button>
        <Button
          aria-label="Vista en lista"
          variant={viewMode === "list" ? "secondary" : "icon"}
          onClick={() => onViewModeChange("list")}
        >
          ≡
        </Button>
        <Button type="button" variant="secondary" onClick={onOpenAssets}>
          Recursos
        </Button>
        <div id="api-status" className="flex items-center gap-2">
          {statusBadge(availability)}
          <Badge tone="neutral">{availability?.provider ?? "OpenAI"}</Badge>
        </div>
      </div>
    </header>
  );
}
