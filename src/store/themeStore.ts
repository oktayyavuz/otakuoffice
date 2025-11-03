import { create } from 'zustand';

type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  getEffectiveTheme: () => 'light' | 'dark';
}

const loadTheme = (): Theme => {
  if (typeof window === 'undefined') return 'system';
  const stored = localStorage.getItem('theme');
  return (stored as Theme) || 'system';
};

const saveTheme = (theme: Theme) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('theme', theme);
  }
};

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: loadTheme(),
  setTheme: (theme: Theme) => {
    set({ theme });
    saveTheme(theme);
    applyTheme(theme);
  },
  getEffectiveTheme: () => {
    const { theme } = get();
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  },
}));

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const effectiveTheme = theme === 'system' 
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;

  root.classList.remove('light', 'dark');
  root.classList.add(effectiveTheme);
}


if (typeof window !== 'undefined') {
  const initTheme = () => {
    try {
      const store = useThemeStore.getState();
      applyTheme(store.theme);

      
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        const currentTheme = useThemeStore.getState().theme;
        if (currentTheme === 'system') {
          applyTheme('system');
        }
      });
    } catch (error) {
      console.error('Theme initialization error:', error);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTheme);
  } else {
    initTheme();
  }
}

