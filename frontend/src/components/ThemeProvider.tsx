'use client';

import { useEffect } from 'react';
import { useAuth } from './AuthProvider';

const STORAGE_KEY = 'ow_theme';
const FONTSIZE_KEY = 'ow_fontsize';
const HC_KEY = 'ow_hc';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  // First paint: read cached theme/fontSize/hc to avoid FOUC before auth resolves.
  useEffect(() => {
    const cachedTheme = window.localStorage.getItem(STORAGE_KEY);
    if (cachedTheme === 'light') document.documentElement.classList.remove('dark');
    const cachedFs = window.localStorage.getItem(FONTSIZE_KEY);
    if (cachedFs === 'md' || cachedFs === 'lg') document.documentElement.setAttribute('data-fontsize', cachedFs);
    else document.documentElement.setAttribute('data-fontsize', 'sm');
    const cachedHc = window.localStorage.getItem(HC_KEY);
    if (cachedHc === 'true') document.documentElement.classList.add('hc');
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