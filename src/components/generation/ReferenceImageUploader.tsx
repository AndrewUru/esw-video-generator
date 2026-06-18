"use client";

import type { DragEvent } from "react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatFileSize } from "@/lib/ai-video/options";

export interface ReferenceImageState {
  file: File;
  previewUrl: string;
}

interface ReferenceImageUploaderProps {
  value: ReferenceImageState | null;
  maxImageBytes: number;
  supportedMimeTypes: string[];
  disabled?: boolean;
  onChange: (value: ReferenceImageState | null) => void;
}

function isValidImageFile(
  file: File,
  supportedMimeTypes: string[],
  maxImageBytes: number,
): string | null {
  if (!supportedMimeTypes.includes(file.type)) {
    return "Usa una imagen JPEG, PNG o WEBP.";
  }

  if (file.size > maxImageBytes) {
    return `La imagen supera ${formatFileSize(maxImageBytes)}.`;
  }

  return null;
}

export function ReferenceImageUploader({
  value,
  maxImageBytes,
  supportedMimeTypes,
  disabled = false,
  onChange,
}: ReferenceImageUploaderProps) {
  const inputId = useId();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const setFile = (file: File) => {
    const validationMessage = isValidImageFile(
      file,
      supportedMimeTypes,
      maxImageBytes,
    );

    if (validationMessage) {
      setErrorMessage(validationMessage);
      return;
    }

    if (value?.previewUrl) {
      URL.revokeObjectURL(value.previewUrl);
    }

    setErrorMessage(null);
    onChange({
      file,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();

    if (disabled) {
      return;
    }

    const file = event.dataTransfer.files.item(0);

    if (file) {
      setFile(file);
    }
  };

  const removeImage = () => {
    if (value?.previewUrl) {
      URL.revokeObjectURL(value.previewUrl);
    }

    setErrorMessage(null);
    onChange(null);
  };

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-white">
          Imagen de referencia
        </span>
        <span className="text-xs text-neutral-500">
          JPEG, PNG, WEBP · {formatFileSize(maxImageBytes)}
        </span>
      </div>

      <label
        className="motion-card group grid min-h-[156px] cursor-pointer place-items-center rounded-xl border border-dashed border-white/14 bg-neutral-950/70 p-4 text-center hover:border-lime-300/50 hover:bg-lime-300/[0.03] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime-300"
        htmlFor={inputId}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        {value ? (
          <span className="grid w-full gap-3">
            <span className="relative block overflow-hidden rounded-lg border border-white/10 bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Referencia subida"
                className="h-40 w-full object-cover"
                src={value.previewUrl}
              />
            </span>
            <span className="flex items-center justify-between gap-3 text-left">
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-white">
                  {value.file.name}
                </span>
                <span className="text-xs text-neutral-500">
                  {formatFileSize(value.file.size)}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                onClick={(event) => {
                  event.preventDefault();
                  removeImage();
                }}
              >
                Eliminar
              </Button>
            </span>
          </span>
        ) : (
          <span className="grid gap-2">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-lg bg-white/[0.06] text-lime-200">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M4 16.5V7.5C4 5.57 5.57 4 7.5 4h9C18.43 4 20 5.57 20 7.5v9c0 1.93-1.57 3.5-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="m7 16 3.2-3.2a1.4 1.4 0 0 1 2 0L13 13.6l1.3-1.3a1.4 1.4 0 0 1 2 0L19 15"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
                <path
                  d="M8.5 8.5h.01"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
              </svg>
            </span>
            <span className="text-sm font-medium text-white">
              Arrastra una imagen o haz clic para elegir
            </span>
          </span>
        )}
        <input
          accept={supportedMimeTypes.join(",")}
          className="sr-only"
          disabled={disabled}
          id={inputId}
          type="file"
          onChange={(event) => {
            const file = event.target.files?.item(0);

            if (file) {
              setFile(file);
            }
          }}
        />
      </label>

      {errorMessage ? (
        <p className="motion-soft-enter text-sm text-red-200" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
