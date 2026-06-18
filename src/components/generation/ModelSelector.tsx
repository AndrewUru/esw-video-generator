import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { MODEL_LABELS } from "@/lib/ai-video/options";
import type { AiVideoAvailability, AiVideoModel } from "@/types/ai-video";

interface ModelSelectorProps {
  value: AiVideoModel;
  availability: AiVideoAvailability | null;
  onChange: (value: AiVideoModel) => void;
}

export function ModelSelector({
  value,
  availability,
  onChange,
}: ModelSelectorProps) {
  const supportedModels = availability?.supportedModels ?? ["sora-2", "sora-2-pro"];

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-white">Modelo</span>
        {availability?.mockMode ? <Badge tone="warning">Mock mode</Badge> : null}
      </div>
      <Select
        aria-label="Modelo"
        label="Modelo"
        options={supportedModels.map((model) => ({
          value: model,
          label: MODEL_LABELS[model],
        }))}
        value={value}
        onChange={(nextValue) => onChange(nextValue as AiVideoModel)}
      />
    </div>
  );
}
