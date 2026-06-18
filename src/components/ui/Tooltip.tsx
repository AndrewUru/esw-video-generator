"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface TooltipProps {
  label: string;
  children: ReactNode;
}

interface TooltipPosition {
  left: number;
  top: number;
  placement: "left" | "right";
}

const TOOLTIP_WIDTH = 288;
const TOOLTIP_OFFSET = 12;
const VIEWPORT_PADDING = 12;

export function Tooltip({ label, children }: TooltipProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<TooltipPosition>({
    left: 0,
    top: 0,
    placement: "right",
  });

  const updatePosition = useCallback(() => {
    const triggerElement = triggerRef.current;

    if (!triggerElement) {
      return;
    }

    const rect = triggerElement.getBoundingClientRect();
    const fitsRight =
      rect.right + TOOLTIP_OFFSET + TOOLTIP_WIDTH <=
      window.innerWidth - VIEWPORT_PADDING;
    const top = Math.min(
      Math.max(rect.top + rect.height / 2, VIEWPORT_PADDING + 16),
      window.innerHeight - VIEWPORT_PADDING - 16,
    );

    if (fitsRight) {
      setPosition({
        left: rect.right + TOOLTIP_OFFSET,
        top,
        placement: "right",
      });
      return;
    }

    setPosition({
      left: Math.max(
        TOOLTIP_WIDTH + VIEWPORT_PADDING,
        rect.left - TOOLTIP_OFFSET,
      ),
      top,
      placement: "left",
    });
  }, []);

  const showTooltip = () => {
    updatePosition();
    setVisible(true);
  };

  const tooltip =
    visible && typeof document !== "undefined"
      ? createPortal(
          <span
            className="motion-tooltip pointer-events-none fixed z-50 max-w-72 rounded-md border border-white/10 bg-neutral-950 px-2.5 py-1.5 text-xs font-medium leading-5 text-white shadow-xl"
            role="tooltip"
            style={{
              left: position.left,
              top: position.top,
              transform:
                position.placement === "left"
                  ? "translate(-100%, -50%)"
                  : "translateY(-50%)",
            }}
          >
            {label}
          </span>,
          document.body,
        )
      : null;

  return (
    <span
      ref={triggerRef}
      className="relative inline-flex min-w-0"
      onBlur={() => setVisible(false)}
      onFocus={showTooltip}
      onPointerEnter={showTooltip}
      onPointerLeave={() => setVisible(false)}
    >
      {children}
      {tooltip}
    </span>
  );
}
