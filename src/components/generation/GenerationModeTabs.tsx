import { Tabs } from "@/components/ui/Tabs";
import type { AiVideoGenerationMode } from "@/types/ai-video";

interface GenerationModeTabsProps {
  value: AiVideoGenerationMode;
  onChange: (value: AiVideoGenerationMode) => void;
}

export function GenerationModeTabs({
  value,
  onChange,
}: GenerationModeTabsProps) {
  return (
    <Tabs
      className="w-full"
      items={[
        { value: "text-to-video", label: "Texto a vídeo" },
        { value: "image-to-video", label: "Imagen a vídeo" },
      ]}
      label="Modo de generación"
      value={value}
      onChange={(nextValue) => onChange(nextValue as AiVideoGenerationMode)}
    />
  );
}
