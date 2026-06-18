import type { SelectHTMLAttributes } from "react";
import { cx } from "@/lib/classnames";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  label: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

export function Select({
  className,
  label,
  options,
  value,
  onChange,
  ...props
}: SelectProps) {
  return (
    <label className="grid min-w-0 gap-2 text-sm text-neutral-200">
      <span className="font-medium">{label}</span>
      <select
        className={cx(
          "h-11 w-full min-w-0 rounded-lg border border-white/10 bg-neutral-950 px-3 text-sm text-white outline-none transition focus:border-lime-300 focus:ring-2 focus:ring-lime-300/20 disabled:opacity-50",
          className,
        )}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.description
              ? `${option.label} - ${option.description}`
              : option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
