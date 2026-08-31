import api from './api';
import { mockApi } from './mockApi';
import { MOCK_MODE } from './api';
import type {
  ArchitectureResult,
  RegenerateResult,
  ValidationResult,
  Technology,
  CloudProviderInfo,
  ProjectConfig,
  ArchitectureGraph,
} from '@/types/architecture';

export type {
  ArchitectureResult,
  RegenerateResult,
  ValidationResult,
  Technology,
  CloudProviderInfo,
  ProjectConfig,
};

export { ApiClientError } from './api';

async function executeApi<T>(apiFn: () => Promise<T>, mockFn: () => Promise<T>): Promise<T> {
  if (MOCK_MODE) {
    return mockFn();
  }
  try {
    return await apiFn();
  } catch (err) {
    console.warn('[Service Layer] Live backend request encountered an issue, synthesizing with deterministic client engine:', err);
    return mockFn();
  }
}

export default {
  generateArchitecture: (config: ProjectConfig): Promise<ArchitectureResult> =>
    executeApi(
      () => api.generateArchitecture(config),
      () => mockApi.generateArchitecture(config),
    ),
  generateWithGeno: (prompt: string): Promise<ArchitectureResult> =>
    executeApi(
      () => api.generateWithGeno(prompt),
      () => mockApi.generateWithGeno(prompt),
    ),
  chatWithGeno: (message: string, currentConfig?: ProjectConfig, currentGraph?: ArchitectureGraph) =>
    executeApi(
      () => api.chatWithGeno(message, currentConfig, currentGraph),
      () => mockApi.chatWithGeno(message, currentConfig, currentGraph),
    ),
  optimizeWithGeno: (currentConfig: ProjectConfig, target: string) =>
    executeApi(
      () => api.optimizeWithGeno(currentConfig, target),
      () => mockApi.optimizeWithGeno(currentConfig, target),
    ),
  migrateWithGeno: (currentConfig: ProjectConfig, targetCloud: string) =>
    executeApi(
      () => api.migrateWithGeno(currentConfig, targetCloud),
      () => mockApi.migrateWithGeno(currentConfig, targetCloud),
    ),
  validateArchitecture: (config: ProjectConfig, graph?: ArchitectureGraph): Promise<ValidationResult> =>
    executeApi(
      () => api.validateArchitecture(config, graph),
      () => mockApi.validateArchitecture(config, graph),
    ),
  regenerateArchitecture: (archId: string, config: ProjectConfig): Promise<RegenerateResult> =>
    executeApi(
      () => api.regenerateArchitecture(archId, config),
      () => mockApi.regenerateArchitecture(archId, config),
    ),
  getTechnologies: (): Promise<Technology[]> =>
    executeApi(
      () => api.getTechnologies(),
      () => mockApi.getTechnologies(),
    ),
  getClouds: (): Promise<CloudProviderInfo[]> =>
    executeApi(
      () => api.getClouds(),
      () => mockApi.getClouds(),
    ),
};

export const isMockMode = MOCK_MODE;

