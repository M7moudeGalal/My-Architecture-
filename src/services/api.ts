import type {
  ArchitectureResult,
  RegenerateResult,
  ValidationResult,
  Technology,
  CloudProviderInfo,
  ProjectConfig,
  ArchitectureGraph,
  ArchitectureDiff,
} from '@/types/architecture';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';
const MOCK_MODE = import.meta.env.VITE_MOCK_API === 'true';
const REQUEST_TIMEOUT = 60000;

export class ApiClientError extends Error {
  code: string;
  details?: unknown;

  constructor(code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.details = details;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const isFormData = options.body instanceof FormData;
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorBody: { error?: { code?: string; message?: string } } | null = null;
      try {
        errorBody = await response.json();
      } catch {
        // response has no JSON body
      }
      const code = errorBody?.error?.code ?? `HTTP_${response.status}`;
      const message = errorBody?.error?.message ?? `Request failed with status ${response.status}`;
      throw new ApiClientError(code, message, errorBody);
    }

    const data = await response.json();
    return data as T;
  } catch (err) {
    clearTimeout(timeoutId);

    if (err instanceof ApiClientError) throw err;

    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError('TIMEOUT', 'The request took too long. Please try again.');
    }

    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new ApiClientError(
        'BACKEND_UNAVAILABLE',
        'Could not reach the backend architecture engine. Please check your connection and try again.',
      );
    }

    throw new ApiClientError(
      'UNKNOWN',
      'Something went wrong. Please try again.',
      err,
    );
  }
}

const api = {
  /**
   * Generates architecture using the 8-step wizard config.
   */
  async generateArchitecture(config: ProjectConfig): Promise<ArchitectureResult> {
    return request<ArchitectureResult>('/api/v1/architecture/generate', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  /**
   * Generates full canonical architecture from Geno natural language prompt.
   */
  async generateWithGeno(prompt: string): Promise<ArchitectureResult> {
    return request<ArchitectureResult>('/api/v1/geno/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  },

  /**
   * Conversational architecture modification ("Make it cheaper", "Migrate to GCP").
   */
  async chatWithGeno(
    message: string,
    currentConfig?: ProjectConfig,
    currentGraph?: ArchitectureGraph,
  ): Promise<{
    answer: string;
    architecture_changes?: string[];
    affected_components?: string[];
    updated_graph?: ArchitectureGraph;
    updated_config?: ProjectConfig;
    diff?: ArchitectureDiff;
    reasoning?: string;
    warnings?: string[];
  }> {
    return request('/api/v1/geno/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        currentConfig,
        currentGraph,
      }),
    });
  },

  /**
   * Optimizes architecture for cost, scalability, or performance.
   */
  async optimizeWithGeno(currentConfig: ProjectConfig, target: string): Promise<{
    optimized_config: ProjectConfig;
    graph: ArchitectureGraph;
    score: unknown;
    validation: unknown;
    diff: ArchitectureDiff;
    explanation: string;
  }> {
    return request('/api/v1/geno/optimize', {
      method: 'POST',
      body: JSON.stringify({ current_config: currentConfig, target }),
    });
  },

  /**
   * Migrates cloud provider.
   */
  async migrateWithGeno(currentConfig: ProjectConfig, targetCloud: string): Promise<{
    migrated_config: ProjectConfig;
    graph: ArchitectureGraph;
    score: unknown;
    validation: unknown;
    diff: ArchitectureDiff;
    migration_steps: string[];
    migration_risks: string[];
  }> {
    return request('/api/v1/geno/migrate', {
      method: 'POST',
      body: JSON.stringify({ current_config: currentConfig, target_cloud: targetCloud }),
    });
  },

  /**
   * Validates architecture for SPOFs and compatibility.
   */
  async validateArchitecture(config: ProjectConfig, graph?: ArchitectureGraph): Promise<ValidationResult> {
    const res = await request<{ validation: ValidationResult }>('/api/v1/architecture/validate', {
      method: 'POST',
      body: JSON.stringify({ config, graph }),
    });
    return res.validation;
  },

  /**
   * Regenerates architecture with diff.
   */
  async regenerateArchitecture(archId: string, config: ProjectConfig): Promise<RegenerateResult> {
    return request<RegenerateResult>('/api/v1/architecture/regenerate', {
      method: 'POST',
      body: JSON.stringify({ current_config: config }),
    });
  },

  /**
   * Structural and visual diff between two architecture graphs.
   */
  async diffArchitecture(graphA: ArchitectureGraph, graphB: ArchitectureGraph): Promise<{ diff: ArchitectureDiff }> {
    return request('/api/v1/architecture/diff', {
      method: 'POST',
      body: JSON.stringify({ graph_a: graphA, graph_b: graphB }),
    });
  },

  /**
   * Lists supported technologies.
   */
  async getTechnologies(): Promise<Technology[]> {
    return request<Technology[]>('/api/v1/technologies');
  },

  /**
   * Lists cloud providers and managed services.
   */
  async getClouds(): Promise<CloudProviderInfo[]> {
    return request<CloudProviderInfo[]>('/api/v1/clouds');
  },

  /**
   * Free Workspace: Failure blast-radius simulation.
   */
  async simulateFailure(targetComponent: string, nodes: unknown[], edges: unknown[]): Promise<unknown> {
    return request('/api/v1/free-workspace/simulate-failure', {
      method: 'POST',
      body: JSON.stringify({
        target_component: targetComponent,
        nodes,
        edges,
      }),
    });
  },

  /**
   * Free Workspace: 10x traffic scale bottleneck simulation.
   */
  async simulateScale(scaleFactor: string, nodes: unknown[], edges: unknown[]): Promise<unknown> {
    return request('/api/v1/free-workspace/simulate-scale', {
      method: 'POST',
      body: JSON.stringify({
        scale_factor: scaleFactor,
        nodes,
        edges,
      }),
    });
  },

  /**
   * Free Workspace: Autonomous diagram analysis.
   */
  async analyzeFreeWorkspace(nodes: unknown[], edges: unknown[]): Promise<unknown> {
    return request('/api/v1/free-workspace/analyze', {
      method: 'POST',
      body: JSON.stringify({ nodes, edges }),
    });
  },

  /**
   * Free Workspace: Convert diagram to Canonical Architecture State.
   */
  async convertFreeWorkspace(name: string, nodes: unknown[], edges: unknown[]): Promise<unknown> {
    return request('/api/v1/free-workspace/convert', {
      method: 'POST',
      body: JSON.stringify({ name, nodes, edges }),
    });
  },

  /**
   * Free Workspace: Deterministic graph validation.
   */
  async validateGraph(nodes: unknown[], edges: unknown[], projectConfig?: unknown): Promise<unknown> {
    return request('/api/v1/free-workspace/validate-graph', {
      method: 'POST',
      body: JSON.stringify({ nodes, edges, project_config: projectConfig }),
    });
  },

  /**
   * Free Workspace: Single connection compatibility validation.
   */
  async validateConnection(
    source: unknown,
    target: unknown,
    protocol?: string,
    direction?: string,
    isUserOverride?: boolean,
  ): Promise<unknown> {
    return request('/api/v1/free-workspace/validate-connection', {
      method: 'POST',
      body: JSON.stringify({
        source,
        target,
        protocol,
        direction,
        is_user_override: isUserOverride,
      }),
    });
  },
};

export type ApiService = typeof api;
export { MOCK_MODE };
export default api;

