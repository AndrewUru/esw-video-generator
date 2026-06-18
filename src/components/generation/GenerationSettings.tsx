"use client";

import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { Tabs } from "@/components/ui/Tabs";
import { Tooltip } from "@/components/ui/Tooltip";
import {
  SECONDS_OPTIONS,
  SIZE_OPTIONS,
  getAspectRatioFromSize,
  getSizeForAspectRatio,
} from "@/lib/ai-video/options";
import type {
  AiVideoAspectRatio,
  AiVideoAvailability,
  AiVideoSeconds,
  AiVideoSize,
} from "@/types/ai-video";

interface GenerationSettingsProps {
  size: AiVideoSize;
  seconds: AiVideoSeconds;
  availability: AiVideoAvailability | null;
  disabled?: boolean;
  onSizeChange: (value: AiVideoSize) => void;
  onSecondsChange: (value: AiVideoSeconds) => void;
}

export function GenerationSettings({
  size,
  seconds,
  availability,
  disabled = false,
  onSizeChange,
  onSecondsChange,
}: GenerationSettingsProps) {
  const aspectRatio = getAspectRatioFromSize(size);
  const supportedSizes = availability?.supportedSizes;
  const supportedSeconds = availability?.supportedSeconds;

  return (
    <details className="motion-card group rounded-xl border border-white/10 bg-white/[0.035] p-4" open>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-white">
        Configuración avanzada
        <Badge tone="neutral">OpenAI</Badge>
      </summary>

      <div className="mt-4 grid gap-4">
        <div className="grid gap-2">
          <span className="text-sm font-medium text-neutral-200">Formato</span>
          <Tabs
            compact
            items={[
              { value: "9:16", label: "9:16" },
              { value: "16:9", label: "16:9" },
              { value: "1:1", label: "1:1", disabled: true, badge: "Pronto" },
            ]}
            label="Formato"
            value={aspectRatio}
            onChange={(nextValue) =>
              onSizeChange(getSizeForAspectRatio(nextValue as AiVideoAspectRatio))
            }
          />
        </div>

        <Select
          disabled={disabled}
          label="Resolución"
          options={SIZE_OPTIONS.map((option) => ({
            value: option.value,
            label: option.label,
            description: option.description,
            disabled: supportedSizes
              ? !supportedSizes.includes(option.value)
              : false,
          }))}
          value={size}
          onChange={(nextValue) => onSizeChange(nextValue as AiVideoSize)}
        />

        <Select
          disabled={disabled}
          label="Duración"
          options={SECONDS_OPTIONS.map((option) => ({
            value: option.value,
            label: option.label,
            disabled: supportedSeconds
              ? !supportedSeconds.includes(option.value)
              : false,
          }))}
          value={seconds}
          onChange={(nextValue) => onSecondsChange(nextValue as AiVideoSeconds)}
        />

        <div className="grid gap-3 rounded-lg border border-white/10 bg-neutral-950/60 p-3">
          <Tooltip label="Este proveedor no admite este control en la ruta actual.">
            <label className="flex items-center justify-between gap-3 text-sm text-neutral-500">
              Audio nativo
              <input disabled className="h-4 w-4 accent-lime-300" type="checkbox" />
            </label>
          </Tooltip>
          <Tooltip label="Se preparará en una fase posterior.">
            <Slider
              disabled
              label="Creatividad"
              max={100}
              min={0}
              value={50}
              valueLabel="UI"
              onChange={() => undefined}
            />
          </Tooltip>
          <label className="grid gap-2 text-sm text-neutral-500">
            Prompt negativo
            <input
              disabled
              className="h-10 rounded-lg border border-white/10 bg-neutral-950 px-3 text-sm"
              placeholder="No disponible"
              type="text"
            />
          </label>
        </div>
      </div>
    </details>
  );
}
