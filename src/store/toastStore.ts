import { create } from 'zustand';
import type { ToastData, ToastType } from '@/components/ui/Toast';

interface ToastState {
  toasts: ToastData[];
  addToast: (type: ToastType, message: string) => void;
  dismissToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (type, message) =>
    set((state) => ({
      toasts: [...state.toasts, { id: `${Date.now()}-${Math.random()}`, type, message }],
    })),
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
