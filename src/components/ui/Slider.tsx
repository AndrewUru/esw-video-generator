import type { InputHTMLAttributes } from "react";

interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueLabel?: string;
  onChange: (value: number) => void;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  valueLabel,
  onChange,
  ...props
}: SliderProps) {
  return (
    <label className="grid gap-2 text-sm text-neutral-200">
      <span className="flex items-center justify-between gap-3 font-medium">
        {label}
        {valueLabel ? (
          <span className="text-xs text-neutral-400">{valueLabel}</span>
        ) : null}
      </span>
      <input
        className="h-2 w-full accent-lime-300"
        max={max}
        min={min}
        step={step}
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        {...props}
      />
    </label>
  );
}
