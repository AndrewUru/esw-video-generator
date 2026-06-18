"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getDefaultGenerationPreferences,
  loadGenerationPreferences,
  saveGenerationPreferences,
} from "@/lib/storage/generation-storage";
import type { GenerationPreferences } from "@/types/ai-video";

const MAX_PROMPT_HISTORY_ITEMS = 12;

export function useLocalGenerationPreferences() {
  const [preferences, setPreferences] = useState<GenerationPreferences>(() =>
    getDefaultGenerationPreferences(),
  );

  useEffect(() => {
    let active = true;
    const timeoutId = window.setTimeout(() => {
      if (active) {
        setPreferences(loadGenerationPreferences());
      }
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  const updatePreferences = useCallback(
    (updates: Partial<GenerationPreferences>) => {
      setPreferences((currentPreferences) => {
        const nextPreferences = {
          ...currentPreferences,
          ...updates,
        };

        saveGenerationPreferences(nextPreferences);
        return nextPreferences;
      });
    },
    [],
  );

  const addPromptToHistory = useCallback((prompt: string) => {
    const normalizedPrompt = prompt.trim();

    if (!normalizedPrompt) {
      return;
    }

    setPreferences((currentPreferences) => {
      const promptHistory = [
        normalizedPrompt,
        ...currentPreferences.promptHistory.filter(
          (item) => item !== normalizedPrompt,
        ),
      ].slice(0, MAX_PROMPT_HISTORY_ITEMS);

      const nextPreferences = {
        ...currentPreferences,
        promptHistory,
      };

      saveGenerationPreferences(nextPreferences);
      return nextPreferences;
    });
  }, []);

  return {
    preferences,
    updatePreferences,
    addPromptToHistory,
  };
}
