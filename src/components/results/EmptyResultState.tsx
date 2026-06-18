import { Button } from "@/components/ui/Button";
import { ThreeStatusScene } from "@/components/ui/ThreeStatusScene";

interface EmptyResultStateProps {
  onUsePrompt: (prompt: string) => void;
}

const EXAMPLE_PROMPTS = [
  {
    label: "Marca tecnológica",
    prompt:
      "Anuncio vertical de una marca tecnológica con luz de estudio y movimiento suave.",
  },
  {
    label: "Producto premium",
    prompt:
      "Producto premium sobre fondo oscuro, cámara lenta y detalles macro.",
  },
  {
    label: "Equipo creativo",
    prompt:
      "Equipo creativo revisando una campaña digital con estética limpia.",
  },
];

export function EmptyResultState({ onUsePrompt }: EmptyResultStateProps) {
  return (
    <div className="motion-panel relative isolate grid h-full min-h-[420px] overflow-hidden rounded-xl border border-white/10 bg-neutral-950/70 p-8 text-center">
      <ThreeStatusScene
        className="absolute inset-0 opacity-45 sm:opacity-70 lg:opacity-80"
        variant="idle"
      />
      <div className="relative z-10 m-auto max-w-xl">
        <h2 className="mt-6 text-2xl font-semibold text-white">
          Tus vídeos generados aparecerán aquí.
        </h2>
        <p className="mt-3 text-sm leading-6 text-neutral-400">
          Describe una escena o sube una imagen de referencia para comenzar.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {EXAMPLE_PROMPTS.map((example) => (
            <Button
              key={example.label}
              type="button"
              variant="secondary"
              onClick={() => onUsePrompt(example.prompt)}
            >
              {example.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
