import { create } from 'zustand';
import type { ProjectConfig, PriorityKey } from '@/types/architecture';

const defaultConfig: ProjectConfig = {
  projectType: 'ecommerce',
  scale: '10K-100K',
  traffic: 'moderate',
  architecture: 'auto',
  database: 'auto',
  databaseStrategy: 'auto',
  cloud: 'aws',
  containerization: 'docker',
  orchestration: 'eks',
  communication: 'rest',
  cache: 'auto',
  messaging: 'auto',
  auth: 'jwt',
  storage: 'auto',
  priorities: ['scalability', 'performance', 'security'],
};

interface ConfigState {
  config: ProjectConfig;
  currentStep: number;
  updateConfig: (partial: Partial<ProjectConfig>) => void;
  setStep: (step: number) => void;
  setConfig: (config: ProjectConfig) => void;
  nextStep: () => void;
  prevStep: () => void;
  reorderPriorities: (newOrder: PriorityKey[]) => void;
  reset: () => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  config: defaultConfig,
  currentStep: 0,
  updateConfig: (partial) =>
    set((state) => ({ config: { ...state.config, ...partial } })),
  setConfig: (config) => set({ config }),
  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
  prevStep: () => set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) })),
  reorderPriorities: (newOrder) =>
    set((state) => ({ config: { ...state.config, priorities: newOrder } })),
  reset: () => set({ config: defaultConfig, currentStep: 0 }),
}));
