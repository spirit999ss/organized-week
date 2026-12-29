'use client';

import { useEffect, useState } from 'react';

export type FontSize = 'sm' | 'md' | 'lg';

const FONTSIZE_KEY = 'ow_fontsize';
const HC_KEY = 'ow_hc';

function applyFontSize(v: FontSize) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-fontsize', v);
}

function applyHighContrast(on: boolean) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('hc', on);
}

export function usePreferences() {
  const [fontSize, setFontSizeState] = useState<FontSize>('sm');
  const [highContrast, setHcState] = useState(false);

  useEffect(() => {
    const fs = (window.localStorage.getItem(FONTSIZE_KEY) as FontSize | null) ?? 'sm';
    const hc = window.localStorage.getItem(HC_KEY) === 'true';
    setFontSizeState(fs);
    setHcState(hc);
    applyFontSize(fs);
    applyHighContrast(hc);
  }, []);

  const setFontSize = (v: FontSize) => {
    setFontSizeState(v);
    applyFontSize(v);
    window.localStorage.setItem(FONTSIZE_KEY, v);
  };

  const setHighContrast = (on: boolean) => {
    setHcState(on);
    applyHighContrast(on);
    window.localStorage.setItem(HC_KEY, on ? 'true' : 'false');
  };

  return { fontSize, highContrast, setFontSize, setHighContrast };
}
