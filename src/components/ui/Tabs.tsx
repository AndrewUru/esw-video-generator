import { cx } from "@/lib/classnames";

export interface TabItem {
  value: string;
  label: string;
  disabled?: boolean;
  badge?: string;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  label: string;
  onChange: (value: string) => void;
  compact?: boolean;
  className?: string;
}

export function Tabs({
  items,
  value,
  label,
  onChange,
  compact = false,
  className,
}: TabsProps) {
  return (
    <div
      aria-label={label}
      className={cx(
        "inline-flex rounded-lg border border-white/10 bg-neutral-950/80 p-1",
        className,
      )}
      role="tablist"
    >
      {items.map((item) => {
        const active = item.value === value;

        return (
          <button
            key={item.value}
            aria-selected={active}
            className={cx(
              "motion-pressable rounded-md font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 disabled:cursor-not-allowed disabled:opacity-40",
              compact ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2 text-sm",
              active
                ? "bg-white text-neutral-950 shadow-sm shadow-white/10"
                : "text-neutral-400 hover:text-white",
            )}
            disabled={item.disabled}
            role="tab"
            type="button"
            onClick={() => onChange(item.value)}
          >
            <span>{item.label}</span>
            {item.badge ? (
              <span className="ml-2 rounded-full bg-lime-400/20 px-1.5 py-0.5 text-[10px] text-lime-100">
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
