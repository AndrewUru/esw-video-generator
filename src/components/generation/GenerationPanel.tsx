"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { GenerationButton } from "@/components/generation/GenerationButton";
import { GenerationMetadata } from "@/components/generation/GenerationMetadata";
import { GenerationModeTabs } from "@/components/generation/GenerationModeTabs";
import { GenerationProgress } from "@/components/generation/GenerationProgress";
import { GenerationSettings } from "@/components/generation/GenerationSettings";
import { ModelSelector } from "@/components/generation/ModelSelector";
import { PromptComposer } from "@/components/generation/PromptComposer";
import {
  ReferenceImageUploader,
  type ReferenceImageState,
} from "@/components/generation/ReferenceImageUploader";
import { normalizeObjective, parseTagInput } from "@/lib/ai-video/metadata";
import type {
  AiVideoAvailability,
  AiVideoGenerationInput,
  AiVideoGenerationMode,
  AiVideoGenerationJob,
  AiVideoModel,
  AiVideoSeconds,
  AiVideoSize,
  AiVideoUiState,
  GenerationPreferences,
} from "@/types/ai-video";

interface GenerationPanelProps {
  preferences: GenerationPreferences;
  availability: AiVideoAvailability | null;
  uiState: AiVideoUiState;
  activeJob: AiVideoGenerationJob | null;
  canGenerate: boolean;
  isPolling: boolean;
  elapsedMs: number;
  errorMessage: string | null;
  onPreferenceChange: (updates: Partial<GenerationPreferences>) => void;
  onGenerate: (input: AiVideoGenerationInput) => void;
  onCancelPolling: () => void;
}

const INITIAL_PROMPT =
  "Vídeo promocional vertical para una consultora digital: estudio moderno, pantallas con métricas, movimiento de cámara suave, luz limpia y sensación premium.";

function getInitialPrompt(preferences: GenerationPreferences): string {
  return typeof preferences.draftPrompt === "string"
    ? preferences.draftPrompt
    : preferences.promptHistory[0] ?? INITIAL_PROMPT;
}

export function GenerationPanel({
  preferences,
  availability,
  uiState,
  activeJob,
  canGenerate,
  isPolling,
  elapsedMs,
  errorMessage,
  onPreferenceChange,
  onGenerate,
  onCancelPolling,
}: GenerationPanelProps) {
  const mode = preferences.mode;
  const prompt = getInitialPrompt(preferences);
  const model = preferences.model;
  const size = preferences.size;
  const seconds = preferences.seconds;
  const objective = preferences.draftObjective ?? "";
  const tagInput = preferences.draftTagInput ?? "";
  const tags = parseTagInput(tagInput);
  const [referenceImage, setReferenceImage] =
    useState<ReferenceImageState | null>(null);
  const referenceImageRef = useRef<ReferenceImageState | null>(null);

  useEffect(() => {
    referenceImageRef.current = referenceImage;
  }, [referenceImage]);

  useEffect(() => {
    return () => {
      if (referenceImageRef.current?.previewUrl) {
        URL.revokeObjectURL(referenceImageRef.current.previewUrl);
      }
    };
  }, []);

  const updateMode = (nextMode: AiVideoGenerationMode) => {
    onPreferenceChange({ mode: nextMode });
  };

  const updateModel = (nextModel: AiVideoModel) => {
    onPreferenceChange({ model: nextModel });
  };

  const updateSize = (nextSize: AiVideoSize) => {
    onPreferenceChange({ size: nextSize });
  };

  const updateSeconds = (nextSeconds: AiVideoSeconds) => {
    onPreferenceChange({ seconds: nextSeconds });
  };

  const updatePrompt = (nextPrompt: string) => {
    onPreferenceChange({ draftPrompt: nextPrompt });
  };

  const updateObjective = (nextObjective: string) => {
    onPreferenceChange({ draftObjective: nextObjective });
  };

  const updateTagInput = (nextTagInput: string) => {
    onPreferenceChange({ draftTagInput: nextTagInput });
  };

  const submitGeneration = () => {
    onGenerate({
      mode,
      prompt,
      model,
      size,
      seconds,
      objective: normalizeObjective(objective),
      tags,
      referenceImage: referenceImage?.file,
      referenceImageName: referenceImage?.file.name,
      referenceImageSize: referenceImage?.file.size,
    });
  };

  const disabledReason =
    availability?.enabled === false ? availability.message : null;
  const imageModeUnavailable =
    mode === "image-to-video" && availability?.imageToVideoSupported === false;
  const formIncomplete =
    prompt.trim().length < 10 ||
    (mode === "image-to-video" && referenceImage === null) ||
    imageModeUnavailable;
  const generationDisabled = !canGenerate || formIncomplete;

  return (
    <aside className="motion-soft-enter flex min-h-0 flex-col border-white/10 bg-neutral-950 lg:w-[440px] lg:border-r xl:w-[480px]">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime-200">
              Generar
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-white">
              ESW Video Generator
            </h1>
          </div>
          <Badge tone={availability?.mockMode ? "warning" : "neutral"}>
            {availability?.provider ?? "OpenAI"}
          </Badge>
        </div>

        {disabledReason ? (
          <div className="motion-panel mb-4 rounded-xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
            <p>{disabledReason}</p>
            <a
              className="mt-3 inline-flex font-semibold text-amber-50 underline-offset-4 hover:underline"
              href="#api-status"
            >
              Configurar API
            </a>
          </div>
        ) : null}

        <div className="motion-stack grid gap-5">
          <GenerationModeTabs value={mode} onChange={updateMode} />

          {mode === "image-to-video" ? (
            <ReferenceImageUploader
              disabled={availability?.imageToVideoSupported === false}
              maxImageBytes={availability?.maxImageBytes ?? 8 * 1024 * 1024}
              supportedMimeTypes={
                availability?.supportedImageMimeTypes ?? [
                  "image/jpeg",
                  "image/png",
                  "image/webp",
                ]
              }
              value={referenceImage}
              onChange={setReferenceImage}
            />
          ) : null}

          {imageModeUnavailable ? (
            <p className="rounded-lg border border-amber-300/20 bg-amber-400/10 p-3 text-sm text-amber-100">
              Imagen a vídeo no está disponible actualmente para este proveedor.
            </p>
          ) : null}

          <PromptComposer
            disabled={uiState === "submitting" || isPolling}
            maxChars={availability?.maxPromptChars ?? 1200}
            promptHistory={preferences.promptHistory}
            value={prompt}
            onChange={updatePrompt}
            onSubmit={submitGeneration}
          />

          <GenerationMetadata
            disabled={uiState === "submitting" || isPolling}
            objective={objective}
            tagInput={tagInput}
            tags={tags}
            onObjectiveChange={updateObjective}
            onTagInputChange={updateTagInput}
          />

          <ModelSelector
            availability={availability}
            value={model}
            onChange={updateModel}
          />

          <GenerationSettings
            availability={availability}
            disabled={uiState === "submitting" || isPolling}
            seconds={seconds}
            size={size}
            onSecondsChange={updateSeconds}
            onSizeChange={updateSize}
          />

          <GenerationProgress
            elapsedMs={elapsedMs}
            errorMessage={errorMessage}
            isPolling={isPolling}
            job={activeJob}
            onCancelPolling={onCancelPolling}
          />
        </div>
      </div>

      <GenerationButton
        availability={availability}
        disabled={generationDisabled}
        isPolling={isPolling}
        uiState={uiState}
        onClick={submitGeneration}
      />
    </aside>
  );
}
