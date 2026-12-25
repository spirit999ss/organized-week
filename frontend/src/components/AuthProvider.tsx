'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useCurrentUser, type UseCurrentUser } from '../lib/useCurrentUser';

const AuthContext = createContext<UseCurrentUser | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useCurrentUser();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth(): UseCurrentUser {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}