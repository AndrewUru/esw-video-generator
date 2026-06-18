"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GenerationPanel } from "@/components/generation/GenerationPanel";
import { AppHeader, type MediaFilter, type ViewMode } from "@/components/layout/AppHeader";
import { AppSidebar, type AppSection } from "@/components/layout/AppSidebar";
import { AssetLibrary } from "@/components/results/AssetLibrary";
import { GenerationHistory } from "@/components/results/GenerationHistory";
import { ResultWorkspace } from "@/components/results/ResultWorkspace";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Toast } from "@/components/ui/Toast";
import { useGenerationHistory } from "@/hooks/useGenerationHistory";
import { useLocalGenerationPreferences } from "@/hooks/useLocalGenerationPreferences";
import { useVideoGeneration } from "@/hooks/useVideoGeneration";
import { formatTagInput, parseTagInput } from "@/lib/ai-video/metadata";
import type {
  AiVideoAvailability,
  AiVideoGenerationInput,
  GenerationHistoryItem,
} from "@/types/ai-video";

type MobileTab = "create" | "result" | "history";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAvailability(value: unknown): value is AiVideoAvailability {
  return (
    isRecord(value) &&
    typeof value.enabled === "boolean" &&
    typeof value.mockMode === "boolean" &&
    value.provider === "openai" &&
    (value.defaultModel === "sora-2" || value.defaultModel === "sora-2-pro") &&
    Array.isArray(value.supportedModels) &&
    Array.isArray(value.supportedSizes) &&
    Array.isArray(value.supportedSeconds) &&
    Array.isArray(value.supportedAspectRatios) &&
    typeof value.imageToVideoSupported === "boolean" &&
    typeof value.maxPromptChars === "number" &&
    typeof value.maxImageBytes === "number" &&
    Array.isArray(value.supportedImageMimeTypes) &&
    typeof value.status === "string"
  );
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    return null;
  }
}

function createVariationPrompt(prompt: string): string {
  const normalizedPrompt = prompt.replace(/\s+/g, " ").trim();
  const basePrompt =
    normalizedPrompt.length > 820
      ? `${normalizedPrompt.slice(0, 817).trim()}...`
      : normalizedPrompt;

  return `Variación del concepto: ${basePrompt}. Mantener la intención principal, pero cambiar encuadre, ritmo visual, detalles de escena e iluminación para que se sienta como una pieza nueva.`;
}

export function Workspace() {
  const [availability, setAvailability] = useState<AiVideoAvailability | null>(
    null,
  );
  const [activeSection, setActiveSection] = useState<AppSection>("generate");
  const [mobileTab, setMobileTab] = useState<MobileTab>("create");
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [tagFilter, setTagFilter] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [assetsOpen, setAssetsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const lastInputRef = useRef<AiVideoGenerationInput | null>(null);

  const {
    preferences,
    updatePreferences,
    addPromptToHistory,
  } = useLocalGenerationPreferences();
  const {
    history,
    upsertHistoryItem,
    updateHistoryItem,
    deleteHistoryItem,
    toggleFavorite,
  } = useGenerationHistory();

  const generation = useVideoGeneration({
    availability,
    upsertHistoryItem,
    updateHistoryItem,
    addPromptToHistory,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadConfig() {
      const response = await fetch("/api/ai-video/config", {
        cache: "no-store",
      });
      const payload = await readJson(response);

      if (!cancelled && isAvailability(payload)) {
        setAvailability(payload);
      }
    }

    void loadConfig().catch(() => {
      if (!cancelled) {
        setToastMessage("No se pudo consultar el estado de la API.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const allTags = useMemo(() => {
    return Array.from(
      new Set(history.flatMap((item) => item.tags ?? [])),
    ).sort((firstTag, secondTag) => firstTag.localeCompare(secondTag, "es"));
  }, [history]);

  const visibleHistory = useMemo(() => {
    const filteredByFavorite = favoriteOnly
      ? history.filter((item) => item.favorite)
      : history;
    const filteredByTag = tagFilter
      ? filteredByFavorite.filter((item) =>
          (item.tags ?? []).some(
            (tag) =>
              tag.toLocaleLowerCase("es") === tagFilter.toLocaleLowerCase("es"),
          ),
        )
      : filteredByFavorite;

    return mediaFilter === "videos" || mediaFilter === "all"
      ? filteredByTag
      : [];
  }, [favoriteOnly, history, mediaFilter, tagFilter]);

  const activeItem = useMemo(() => {
    if (!generation.activeHistoryId) {
      return null;
    }

    return (
      history.find((historyItem) => historyItem.id === generation.activeHistoryId) ??
      null
    );
  }, [generation.activeHistoryId, history]);

  const startGeneration = useCallback(
    (input: AiVideoGenerationInput) => {
      lastInputRef.current = input;
      setMobileTab("result");
      void generation.startGeneration(input);
    },
    [generation],
  );

  const openHistoryItem = useCallback(
    (item: GenerationHistoryItem) => {
      generation.openHistoryItem(item);
      setMobileTab("result");
    },
    [generation],
  );

  const deleteItem = useCallback(
    (id: string) => {
      deleteHistoryItem(id);

      if (generation.activeHistoryId === id) {
        generation.resetGeneration();
      }
    },
    [deleteHistoryItem, generation],
  );

  const copyPrompt = useCallback((prompt: string) => {
    void navigator.clipboard.writeText(prompt).then(
      () => setToastMessage("Prompt copiado."),
      () => setToastMessage("No se pudo copiar el prompt."),
    );
  }, []);

  const regenerate = useCallback(() => {
    if (lastInputRef.current) {
      startGeneration(lastInputRef.current);
      return;
    }

    if (!activeItem) {
      return;
    }

    if (activeItem.mode === "image-to-video") {
      setToastMessage("Vuelve a subir la imagen para regenerar este vídeo.");
      return;
    }

    startGeneration({
      mode: "text-to-video",
      prompt: activeItem.prompt,
      model: activeItem.model,
      size: activeItem.size,
      seconds: activeItem.seconds,
      objective: activeItem.objective,
      tags: activeItem.tags,
    });
  }, [activeItem, startGeneration]);

  const createVariation = useCallback(
    (item: GenerationHistoryItem) => {
      updatePreferences({
        mode: "text-to-video",
        model: item.model,
        size: item.size,
        seconds: item.seconds,
        draftPrompt: createVariationPrompt(item.prompt),
        draftObjective: item.objective ?? "",
        draftTagInput: formatTagInput([...(item.tags ?? []), "variacion"]),
      });
      setActiveSection("generate");
      setMobileTab("create");
      setAssetsOpen(false);
      setToastMessage("Variación cargada como borrador.");
    },
    [updatePreferences],
  );

  const useExamplePrompt = useCallback(
    (prompt: string) => {
      startGeneration({
        mode: "text-to-video",
        prompt,
        model: preferences.model,
        size: preferences.size,
        seconds: preferences.seconds,
        objective: preferences.draftObjective,
        tags: parseTagInput(preferences.draftTagInput),
      });
    },
    [
      preferences.draftObjective,
      preferences.draftTagInput,
      preferences.model,
      preferences.seconds,
      preferences.size,
      startGeneration,
    ],
  );

  const handleSectionChange = (section: AppSection) => {
    setActiveSection(section);

    if (section === "assets") {
      setAssetsOpen(true);
    }

    if (section === "history") {
      setMobileTab("history");
    }

    if (section === "generate") {
      setMobileTab("create");
    }
  };

  return (
    <div className="h-dvh overflow-hidden bg-neutral-950 text-white">
      <div className="flex h-full min-w-0">
        <AppSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader
            allTags={allTags}
            availability={availability}
            favoriteOnly={favoriteOnly}
            mediaFilter={mediaFilter}
            tagFilter={tagFilter}
            viewMode={viewMode}
            onFavoriteOnlyChange={setFavoriteOnly}
            onMediaFilterChange={setMediaFilter}
            onOpenAssets={() => setAssetsOpen(true)}
            onTagFilterChange={setTagFilter}
            onViewModeChange={setViewMode}
          />

          <div className="border-b border-white/10 bg-neutral-950 px-3 py-2 md:hidden">
            <Tabs
              className="w-full"
              compact
              items={[
                { value: "create", label: "Crear" },
                { value: "result", label: "Resultado" },
                { value: "history", label: "Historial" },
              ]}
              label="Vista móvil"
              value={mobileTab}
              onChange={(nextValue) => setMobileTab(nextValue as MobileTab)}
            />
          </div>

          <main className="min-h-0 flex-1 overflow-hidden">
            <div className="flex h-full min-h-0">
              <div
                className={
                  mobileTab === "create"
                    ? "flex min-w-0 flex-1 lg:flex-none"
                    : "hidden lg:flex"
                }
              >
                <GenerationPanel
                  activeJob={generation.activeJob}
                  availability={availability}
                  canGenerate={generation.canGenerate}
                  elapsedMs={generation.elapsedMs}
                  errorMessage={generation.errorMessage}
                  isPolling={generation.isPolling}
                  preferences={preferences}
                  uiState={generation.uiState}
                  onCancelPolling={generation.cancelPolling}
                  onGenerate={startGeneration}
                  onPreferenceChange={updatePreferences}
                />
              </div>

              <div
                className={
                  mobileTab === "result"
                    ? "flex min-w-0 flex-1"
                    : "hidden min-w-0 flex-1 lg:flex"
                }
              >
                <ResultWorkspace
                  activeId={generation.activeHistoryId}
                  activeItem={activeItem}
                  canRegenerate={generation.canGenerate}
                  history={visibleHistory}
                  onCopyPrompt={copyPrompt}
                  onCreateVariation={createVariation}
                  onDeleteHistoryItem={deleteItem}
                  onOpenHistoryItem={openHistoryItem}
                  onRegenerate={regenerate}
                  onReset={generation.resetGeneration}
                  onToggleFavorite={toggleFavorite}
                  onUsePrompt={useExamplePrompt}
                />
              </div>

              <div
                className={
                  mobileTab === "history"
                    ? "block min-w-0 flex-1 overflow-y-auto bg-neutral-900 p-4 lg:hidden"
                    : "hidden"
                }
              >
                <GenerationHistory
                  activeId={generation.activeHistoryId}
                  items={visibleHistory}
                  onCreateVariation={createVariation}
                  onDelete={deleteItem}
                  onOpen={openHistoryItem}
                  onToggleFavorite={toggleFavorite}
                />
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="fixed bottom-4 right-4 z-40 max-w-sm">
        <Toast message={toastMessage} />
      </div>

      <Modal
        open={assetsOpen}
        title="Recursos"
        onClose={() => setAssetsOpen(false)}
      >
        <AssetLibrary
          items={history}
          onDelete={deleteItem}
          onOpen={openHistoryItem}
        />
      </Modal>
    </div>
  );
}
