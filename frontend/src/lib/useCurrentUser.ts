'use client';

import { useCallback, useEffect, useState } from 'react';
import { authApi, type AuthUser } from './auth';

const AUTH_ERROR_CODES = new Set(['AUTH_REQUIRED', 'AUTH_INVALID', 'AUTH_EXPIRED']);

export interface UseCurrentUser {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
}

export function useCurrentUser(): UseCurrentUser {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const me = await authApi.me();
      setUser(me);
      setError(null);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code && AUTH_ERROR_CODES.has(code)) {
        setUser(null);
      } else {
        setError((e as Error).message ?? 'Unknown error');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { user, loading, error, refresh, setUser };
}