import { cx } from "@/lib/classnames";

interface ToastProps {
  message: string | null;
  tone?: "info" | "error" | "success";
}

export function Toast({ message, tone = "info" }: ToastProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className={cx(
        "motion-toast rounded-lg border px-3 py-2 text-sm shadow-xl",
        tone === "error" && "border-red-300/20 bg-red-400/10 text-red-100",
        tone === "success" &&
          "border-emerald-300/20 bg-emerald-400/10 text-emerald-100",
        tone === "info" && "border-white/10 bg-white/[0.08] text-neutral-100",
      )}
    >
      {message}
    </div>
  );
}
