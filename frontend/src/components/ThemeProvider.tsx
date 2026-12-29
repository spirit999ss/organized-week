'use client';

import { useEffect } from 'react';
import { useAuth } from './AuthProvider';

const STORAGE_KEY = 'ow_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  // First paint: read cached theme to avoid FOUC before auth resolves.
  useEffect(() => {
    const cached = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (cached === 'dark') document.documentElement.classList.add('dark');
    else if (cached === 'light') document.documentElement.classList.remove('dark');
  }, []);

  // When user preference changes (or user logs in), sync DOM + localStorage.
  useEffect(() => {
    if (!user) return;
    const theme = user.themePreference === 'light' ? 'light' : 'dark';
    window.localStorage.setItem(STORAGE_KEY, theme);
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [user]);

  return <>{children}</>;
}