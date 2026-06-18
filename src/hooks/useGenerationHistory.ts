"use client";

import { useCallback, useEffect, useState } from "react";
import {
  loadGenerationHistory,
  saveGenerationHistory,
} from "@/lib/storage/generation-storage";
import type { GenerationHistoryItem } from "@/types/ai-video";

type HistoryUpdater = (
  currentItem: GenerationHistoryItem,
) => GenerationHistoryItem;

export function useGenerationHistory() {
  const [history, setHistoryState] = useState<GenerationHistoryItem[]>([]);

  useEffect(() => {
    let active = true;
    const timeoutId = window.setTimeout(() => {
      if (active) {
        setHistoryState(loadGenerationHistory());
      }
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  const setHistory = useCallback(
    (
      updater:
        | GenerationHistoryItem[]
        | ((currentHistory: GenerationHistoryItem[]) => GenerationHistoryItem[]),
    ) => {
      setHistoryState((currentHistory) => {
        const nextHistory =
          typeof updater === "function" ? updater(currentHistory) : updater;

        saveGenerationHistory(nextHistory);
        return nextHistory;
      });
    },
    [],
  );

  const upsertHistoryItem = useCallback(
    (item: GenerationHistoryItem) => {
      setHistory((currentHistory) => {
        const existingIndex = currentHistory.findIndex(
          (historyItem) => historyItem.id === item.id,
        );

        if (existingIndex === -1) {
          return [item, ...currentHistory];
        }

        return currentHistory.map((historyItem) =>
          historyItem.id === item.id ? item : historyItem,
        );
      });
    },
    [setHistory],
  );

  const updateHistoryItem = useCallback(
    (id: string, updater: Partial<GenerationHistoryItem> | HistoryUpdater) => {
      setHistory((currentHistory) =>
        currentHistory.map((historyItem) => {
          if (historyItem.id !== id) {
            return historyItem;
          }

          return typeof updater === "function"
            ? updater(historyItem)
            : {
                ...historyItem,
                ...updater,
              };
        }),
      );
    },
    [setHistory],
  );

  const deleteHistoryItem = useCallback(
    (id: string) => {
      setHistory((currentHistory) =>
        currentHistory.filter((historyItem) => historyItem.id !== id),
      );
    },
    [setHistory],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      updateHistoryItem(id, (historyItem) => ({
        ...historyItem,
        favorite: !historyItem.favorite,
        updatedAt: new Date().toISOString(),
      }));
    },
    [updateHistoryItem],
  );

  return {
    history,
    upsertHistoryItem,
    updateHistoryItem,
    deleteHistoryItem,
    toggleFavorite,
  };
}
