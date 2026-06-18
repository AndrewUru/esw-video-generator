import type { ReactNode } from "react";
import { cx } from "@/lib/classnames";

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "accent";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-white/10 bg-white/[0.06] text-neutral-300",
  success: "border-emerald-300/20 bg-emerald-400/10 text-emerald-200",
  warning: "border-amber-300/20 bg-amber-400/10 text-amber-200",
  danger: "border-red-300/20 bg-red-400/10 text-red-200",
  accent: "border-lime-300/20 bg-lime-400/10 text-lime-200",
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
