"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface GenerationMetadataProps {
  objective: string;
  tagInput: string;
  tags: string[];
  disabled?: boolean;
  onObjectiveChange: (value: string) => void;
  onTagInputChange: (value: string) => void;
}

const QUICK_TAGS = [
  "reels",
  "producto",
  "servicio",
  "marca",
  "ugc",
  "evento",
];

export function GenerationMetadata({
  objective,
  tagInput,
  tags,
  disabled = false,
  onObjectiveChange,
  onTagInputChange,
}: GenerationMetadataProps) {
  const addTag = (tag: string) => {
    const existingTags = tags.map((item) => item.toLocaleLowerCase("es"));

    if (existingTags.includes(tag.toLocaleLowerCase("es"))) {
      return;
    }

    onTagInputChange([...tags, tag].join(", "));
  };

  const removeTag = (tag: string) => {
    onTagInputChange(
      tags
        .filter(
          (item) =>
            item.toLocaleLowerCase("es") !== tag.toLocaleLowerCase("es"),
        )
        .join(", "),
    );
  };

  return (
    <details className="motion-card group rounded-xl border border-white/10 bg-white/[0.035] p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-white">
        Organización
        <Badge tone={tags.length > 0 ? "accent" : "neutral"}>
          {tags.length} tags
        </Badge>
      </summary>

      <div className="mt-4 grid gap-4">
        <label className="grid gap-2 text-sm text-neutral-200">
          <span className="font-medium">Objetivo / notas</span>
          <textarea
            className="min-h-20 resize-none rounded-lg border border-white/10 bg-neutral-950 px-3 py-2 text-sm leading-6 text-white outline-none transition placeholder:text-neutral-600 focus:border-lime-300 focus:ring-2 focus:ring-lime-300/20 disabled:opacity-50"
            disabled={disabled}
            maxLength={180}
            placeholder="Lanzamiento, captación, demo, recordatorio..."
            value={objective}
            onChange={(event) => onObjectiveChange(event.target.value)}
          />
        </label>

        <label className="grid gap-2 text-sm text-neutral-200">
          <span className="font-medium">Tags</span>
          <input
            className="h-11 rounded-lg border border-white/10 bg-neutral-950 px-3 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-lime-300 focus:ring-2 focus:ring-lime-300/20 disabled:opacity-50"
            disabled={disabled}
            maxLength={140}
            placeholder="cliente, campaña, vertical"
            type="text"
            value={tagInput}
            onChange={(event) => onTagInputChange(event.target.value)}
          />
        </label>

        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag}
                className="motion-pressable rounded-full border border-lime-300/20 bg-lime-400/10 px-2.5 py-1 text-xs font-semibold text-lime-100 hover:border-lime-300/40 disabled:opacity-50"
                disabled={disabled}
                type="button"
                onClick={() => removeTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {QUICK_TAGS.map((tag) => (
            <Button
              key={tag}
              disabled={disabled}
              size="sm"
              type="button"
              variant="ghost"
              onClick={() => addTag(tag)}
            >
              {tag}
            </Button>
          ))}
        </div>
      </div>
    </details>
  );
}
