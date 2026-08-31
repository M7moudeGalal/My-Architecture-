import type {
  ArchitectureResult,
  RegenerateResult,
  ValidationResult,
  ArchitectureAlternative,
  Technology,
  CloudProviderInfo,
  ProjectConfig,
  ArchitectureScore,
  ArchitectureDecision,
} from './architecture';

export interface GenerateRequest {
  config: ProjectConfig;
}

export interface AnalyzeRequest {
  graph_id: string;
}

export interface RegenerateRequest {
  architecture_id: string;
  config: ProjectConfig;
}

export interface ApiResponse<T> {
  data: T;
  error?: never;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  data?: never;
}

export type ApiResult<T> = ApiResponse<T> | ApiError;

export type {
  ArchitectureResult,
  RegenerateResult,
  ValidationResult,
  ArchitectureAlternative,
  Technology,
  CloudProviderInfo,
  ProjectConfig,
  ArchitectureScore,
  ArchitectureDecision,
};
