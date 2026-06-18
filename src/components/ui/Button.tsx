import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/classnames";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "icon";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-lime-400 text-neutral-950 shadow-[0_14px_34px_rgba(163,230,53,0.22)] hover:bg-lime-300 focus-visible:outline-lime-200",
  secondary:
    "border border-white/10 bg-white/[0.06] text-white hover:border-white/20 hover:bg-white/[0.09] focus-visible:outline-lime-300",
  ghost:
    "text-neutral-300 hover:bg-white/[0.06] hover:text-white focus-visible:outline-lime-300",
  danger:
    "border border-red-400/25 bg-red-500/10 text-red-100 hover:bg-red-500/16 focus-visible:outline-red-300",
  icon: "text-neutral-300 hover:bg-white/[0.08] hover:text-white focus-visible:outline-lime-300",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 gap-2 px-3 text-sm",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-12 gap-2.5 px-5 text-base",
};

export function Button({
  className,
  variant = "secondary",
  size = "md",
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isIconOnly = variant === "icon";

  return (
    <button
      className={cx(
        "motion-pressable inline-flex shrink-0 items-center justify-center rounded-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45",
        variantClasses[variant],
        isIconOnly ? "h-10 w-10 p-0" : sizeClasses[size],
        className,
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isIconOnly ? (
        isLoading ? (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
          />
        ) : (
          leftIcon ?? children
        )
      ) : (
        <>
          {isLoading ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
            />
          ) : (
            leftIcon
          )}
          {children}
          {!isLoading ? rightIcon : null}
        </>
      )}
    </button>
  );
}
