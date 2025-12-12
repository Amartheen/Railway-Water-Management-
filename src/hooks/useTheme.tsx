import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  // Get system preference
  const getSystemTheme = (): 'light' | 'dark' => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  };

  // Update resolved theme
  useEffect(() => {
    const resolved = theme === 'system' ? getSystemTheme() : theme;
    setResolvedTheme(resolved);
    
    // Update document class
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolved);
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        setResolvedTheme(getSystemTheme());
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Load theme from localStorage or database
  useEffect(() => {
    const loadTheme = async () => {
      try {
        if (typeof window !== 'undefined') {
          const storedTheme = localStorage.getItem('theme') as Theme | null;
          if (storedTheme) {
            setThemeState(storedTheme);
            return;
          }
        }

        // Try database if Supabase client is available
        try {
          const userRes = await supabase.auth.getUser();
          const user = (userRes as any)?.data?.user;
          if (user) {
            const { data } = await supabase
              .from('user_settings')
              .select('theme')
              .eq('user_id', user.id)
              .maybeSingle();
            if ((data as any)?.theme) {
              setThemeState((data as any).theme as Theme);
            }
          }
        } catch (err) {
          // ignore DB errors (e.g., not configured during dev)
          console.warn('Could not load theme from DB:', err);
        }
      } catch (e) {
        console.warn('Failed to initialize theme:', e);
      }
    };

    loadTheme();
  }, []);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', newTheme);
      }
    } catch {}

    // Save to database if possible
    try {
      const userRes = await supabase.auth.getUser();
      const user = (userRes as any)?.data?.user;
      if (user) {
        await supabase
          .from('user_settings')
          .upsert({ user_id: user.id, theme: newTheme }, { onConflict: 'user_id' });
      }
    } catch (err) {
      // ignore DB save errors
      console.warn('Could not persist theme to DB:', err);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
