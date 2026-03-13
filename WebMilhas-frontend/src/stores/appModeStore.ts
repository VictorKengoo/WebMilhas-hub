import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppMode = 'buyer' | 'seller';

interface AppModeState {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  toggleMode: () => void;
}

export const useAppModeStore = create<AppModeState>()(
  persist(
    (set, get) => ({
      mode: 'buyer',
      setMode: (mode) => set({ mode }),
      toggleMode: () => set({ mode: get().mode === 'buyer' ? 'seller' : 'buyer' }),
    }),
    {
      name: 'webmilhas-app-mode',
    }
  )
);
