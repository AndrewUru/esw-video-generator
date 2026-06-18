"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";

interface ModalProps {
  title: string;
  open: boolean;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, open, children, onClose }: ModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="motion-overlay fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
      role="dialog"
    >
      <div className="motion-modal max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-xl border border-white/10 bg-neutral-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <Button aria-label="Cerrar" variant="icon" onClick={onClose}>
            ×
          </Button>
        </div>
        <div className="max-h-[calc(86vh-64px)] overflow-y-auto p-5">
          {children}
        </div>
      </div>
    </div>
  );
}
