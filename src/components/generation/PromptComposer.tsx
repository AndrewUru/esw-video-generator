"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

interface PromptComposerProps {
  value: string;
  promptHistory: string[];
  maxChars: number;
  disabled?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

const PROMPT_TEMPLATES = [
  {
    value: "brand-service",
    label: "Servicio B2B",
    description: "Consultoría, agencia o SaaS",
    prompt:
      "Vídeo promocional vertical para una marca de servicios digitales: equipo experto en un estudio moderno, pantallas con métricas, clientes revisando resultados, cámara suave, luz limpia y sensación premium.",
  },
  {
    value: "product-premium",
    label: "Producto premium",
    description: "Hero shot y detalles macro",
    prompt:
      "Vídeo vertical de producto premium sobre una superficie elegante: primer plano del objeto, detalles macro, reflejos controlados, fondo limpio, cámara lenta y acabado cinematográfico para redes sociales.",
  },
  {
    value: "app-demo",
    label: "Demo de app",
    description: "Interfaz y beneficio claro",
    prompt:
      "Vídeo promocional de una app digital: persona usando la interfaz en un dispositivo moderno, pantallas con datos claros, transiciones suaves, ambiente profesional, ritmo ágil y aspecto confiable.",
  },
  {
    value: "event-recap",
    label: "Evento",
    description: "Resumen dinámico",
    prompt:
      "Vídeo resumen vertical de un evento profesional: asistentes conversando, escenario iluminado, primeros planos de detalles, energía positiva, cortes dinámicos y cámara fluida con estilo editorial.",
  },
  {
    value: "ugc-scene",
    label: "UGC",
    description: "Natural y creíble",
    prompt:
      "Vídeo vertical estilo UGC de una persona recomendando una marca: encuadre natural, expresión auténtica, luz suave de interior, movimiento leve de cámara y tono cercano sin parecer anuncio tradicional.",
  },
];

const PROMPT_CHECKS = [
  {
    label: "Escena",
    pattern:
      /(escena|video|vídeo|producto|servicio|marca|persona|equipo|app|evento|cliente)/i,
  },
  {
    label: "Cámara",
    pattern:
      /(camara|cámara|plano|travelling|macro|primer plano|lente|encuadre)/i,
  },
  {
    label: "Luz",
    pattern: /(luz|iluminacion|iluminación|sombras|estudio|natural|neon|neón)/i,
  },
  {
    label: "Ritmo",
    pattern: /(movimiento|ritmo|lento|agil|ágil|dinamico|dinámico|transicion|transición)/i,
  },
  {
    label: "Formato",
    pattern: /(vertical|horizontal|redes|reels|shorts|tiktok|youtube|9:16|16:9)/i,
  },
];

function normalizePrompt(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function withoutTrailingPunctuation(value: string): string {
  return value.replace(/[.!?;:\s]+$/g, "");
}

function fitPromptToLimit(value: string, maxChars: number): string {
  if (value.length <= maxChars) {
    return value;
  }

  const shortened = value.slice(0, maxChars - 1).trimEnd();
  const lastSentenceEnd = Math.max(
    shortened.lastIndexOf("."),
    shortened.lastIndexOf(";"),
  );

  if (lastSentenceEnd > Math.floor(maxChars * 0.6)) {
    return shortened.slice(0, lastSentenceEnd + 1);
  }

  return `${withoutTrailingPunctuation(shortened)}.`;
}

function improvePrompt(value: string, maxChars: number): string {
  const normalizedPrompt =
    normalizePrompt(value) || PROMPT_TEMPLATES[0]?.prompt || "";
  const lowerPrompt = normalizedPrompt.toLowerCase();
  const additions: string[] = [];

  if (!/(camara|cámara|plano|travelling|macro|encuadre)/i.test(lowerPrompt)) {
    additions.push("Cámara con movimiento suave, encuadres limpios y foco claro en el sujeto principal.");
  }

  if (!/(luz|iluminacion|iluminación|sombras|estudio|natural)/i.test(lowerPrompt)) {
    additions.push("Iluminación cuidada, contraste controlado y textura visual premium.");
  }

  if (!/(ritmo|lento|agil|ágil|dinamico|dinámico|transicion|transición)/i.test(lowerPrompt)) {
    additions.push("Ritmo fluido con transiciones naturales y sensación profesional.");
  }

  if (!/(vertical|horizontal|redes|reels|shorts|tiktok|youtube|9:16|16:9)/i.test(lowerPrompt)) {
    additions.push("Composición optimizada para redes sociales, sin texto ilegible ni elementos deformados.");
  }

  if (additions.length === 0) {
    additions.push("Refinar detalles visuales: mayor claridad del sujeto, fondo limpio, profundidad y acabado cinematográfico.");
  }

  return fitPromptToLimit(
    `${withoutTrailingPunctuation(normalizedPrompt)}. ${additions.join(" ")}`,
    maxChars,
  );
}

export function PromptComposer({
  value,
  promptHistory,
  maxChars,
  disabled = false,
  onChange,
  onSubmit,
}: PromptComposerProps) {
  const [templateValue, setTemplateValue] = useState("");
  const remainingChars = maxChars - value.length;
  const normalizedValue = normalizePrompt(value);
  const promptChecks = useMemo(
    () =>
      PROMPT_CHECKS.map((check) => ({
        label: check.label,
        ready: check.pattern.test(value),
      })),
    [value],
  );
  const missingChecks = promptChecks.filter((check) => !check.ready);
  const selectedTemplate = PROMPT_TEMPLATES.find(
    (template) => template.value === templateValue,
  );

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-white" htmlFor="prompt">
          Prompt
        </label>
        <span className="text-xs text-neutral-500">
          {remainingChars} caracteres
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {promptChecks.map((check) => (
          <Badge key={check.label} tone={check.ready ? "accent" : "neutral"}>
            {check.label}
          </Badge>
        ))}
      </div>
      <textarea
        className="min-h-[180px] resize-none rounded-xl border border-white/10 bg-neutral-950 p-4 text-sm leading-6 text-white outline-none transition placeholder:text-neutral-600 focus:border-lime-300 focus:ring-2 focus:ring-lime-300/20 disabled:opacity-50"
        disabled={disabled}
        id="prompt"
        maxLength={maxChars}
        placeholder="Plano vertical cinematográfico de una marca lanzando una campaña digital, luz suave, movimiento de cámara lento y composición limpia para redes sociales."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
            event.preventDefault();
            onSubmit();
          }
        }}
      />
      {missingChecks.length > 0 ? (
        <p className="text-xs leading-5 text-neutral-500">
          Faltan: {missingChecks.map((check) => check.label).join(", ")}.
        </p>
      ) : (
        <p className="text-xs leading-5 text-lime-200">
          Prompt listo para generar.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Select
          disabled={disabled}
          label="Plantilla"
          options={[
            { value: "", label: "Elegir plantilla" },
            ...PROMPT_TEMPLATES.map((template) => ({
              value: template.value,
              label: template.label,
              description: template.description,
            })),
          ]}
          value={templateValue}
          onChange={setTemplateValue}
        />
        <Button
          disabled={disabled || !selectedTemplate}
          type="button"
          variant="secondary"
          onClick={() => {
            if (selectedTemplate) {
              onChange(selectedTemplate.prompt);
            }
          }}
        >
          Aplicar
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <Select
          disabled={disabled || promptHistory.length === 0}
          label="Historial de prompts"
          options={[
            { value: "", label: "Seleccionar prompt" },
            ...promptHistory.map((prompt) => ({
              value: prompt,
              label:
                prompt.length > 64 ? `${prompt.slice(0, 61).trim()}...` : prompt,
            })),
          ]}
          value=""
          onChange={(nextValue) => {
            if (nextValue) {
              onChange(nextValue);
            }
          }}
        />
        <Button
          disabled={disabled || value.length === 0}
          type="button"
          variant="ghost"
          onClick={() => onChange("")}
        >
          Limpiar
        </Button>
        <Button
          disabled={disabled || normalizedValue.length === 0}
          type="button"
          variant="secondary"
          onClick={() => onChange(improvePrompt(value, maxChars))}
        >
          Mejorar
        </Button>
      </div>
    </div>
  );
}
