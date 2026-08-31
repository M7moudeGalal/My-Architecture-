import { useCallback } from 'react';
import { useArchitectureStore, GENERATION_STAGES, type GenerationStage } from '@/store/architectureStore';
import { useConfigStore } from '@/store/configStore';
import api from '@/services';
import { ApiClientError } from '@/services/api';

import { mockApi } from '@/services/mockApi';
import type { ArchitectureResult, RegenerateResult } from '@/types/architecture';

export { GENERATION_STAGES, type GenerationStage };

export function useArchitecture() {
  const store = useArchitectureStore();
  const configStore = useConfigStore();

  const generate = useCallback(async () => {
    store.setGenerationStage('analyzing');
    store.setGenerationError(null);

    try {
      const stages: GenerationStage[] = GENERATION_STAGES.map((s) => s.id);
      const stagePromises = stages.map((stage, index) =>
        new Promise<void>((resolve) => {
          setTimeout(() => {
            store.setGenerationStage(stage);
            resolve();
          }, index * 350);
        }),
      );

      let result: ArchitectureResult;
      try {
        const [apiRes] = await Promise.all([
          api.generateArchitecture(configStore.config),
          ...stagePromises,
        ]);
        result = apiRes;
      } catch (apiErr) {
        console.warn('Backend generation API error, using deterministic client engine:', apiErr);
        result = await mockApi.generateArchitecture(configStore.config);
      }

      store.setResult(result);
    } catch (err) {
      console.error('Generation fatal error:', err);
      try {
        const fallback = await mockApi.generateArchitecture(configStore.config);
        store.setResult(fallback);
      } catch (fallbackErr) {
        const message = err instanceof ApiClientError ? err.message : 'Failed to generate architecture. Please try again.';
        store.setGenerationError(message);
      }
    }
  }, [store, configStore]);

  const regenerate = useCallback(async () => {
    if (!store.result) return;
    store.setRegenerating(true);

    try {
      let result: RegenerateResult;
      try {
        result = await api.regenerateArchitecture(store.result.id, configStore.config);
      } catch (apiErr) {
        console.warn('Backend regenerate API error, using client fallback:', apiErr);
        result = await mockApi.regenerateArchitecture(store.result.id, configStore.config);
      }
      store.applyRegeneration(result);
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to regenerate architecture.';
      store.setGenerationError(message);
      store.setRegenerating(false);
    }
  }, [store, configStore]);

  const applyAlternative = useCallback(
    (altIndex: number) => {
      const alt = store.alternatives[altIndex];
      if (alt) store.applyAlternative(alt);
    },
    [store],
  );

  return {
    ...store,
    generate,
    regenerate,
    applyAlternative,
  };
}
