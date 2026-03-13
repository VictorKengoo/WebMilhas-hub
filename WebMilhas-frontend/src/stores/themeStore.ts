import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  applyTheme: () => void;
}

const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      
      setTheme: (theme) => {
        set({ theme });
        get().applyTheme();
      },
      
      applyTheme: () => {
        const { theme } = get();
        const root = document.documentElement;
        const effectiveTheme = theme === 'system' ? getSystemTheme() : theme;
        
        root.classList.remove('light', 'dark');
        root.classList.add(effectiveTheme);
      },
    }),
    {
      name: 'webmilhas-theme',
      onRehydrateStorage: () => (state) => {
        state?.applyTheme();
      },
    }
  )
);

// Listen for system theme changes
if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const { theme, applyTheme } = useThemeStore.getState();
    if (theme === 'system') {
      applyTheme();
    }
  });
}
