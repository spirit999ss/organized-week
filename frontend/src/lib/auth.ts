import { apiFetch } from './api';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  languagePreference: string | null;
  themePreference: string;
  emailVerifiedAt: string | null;
}

export interface SessionItem {
  id: string;
  deviceName: string | null;
  deviceType: string | null;
  userAgent: string | null;
  ipAddress: string | null;
  rememberMe: boolean;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export type LoginResponse =
  | AuthUser
  | {
      status: 'device_limit';
      loginAttemptToken: string;
      activeSessions: SessionItem[];
    };

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  captchaToken?: string;
  language?: 'en' | 'es';
}

export function isDeviceLimit(
  res: LoginResponse,
): res is { status: 'device_limit'; loginAttemptToken: string; activeSessions: SessionItem[] } {
  return (
    typeof res === 'object' &&
    res !== null &&
    'loginAttemptToken' in res
  );
}

export const authApi = {
  register: (input: RegisterInput) =>
    apiFetch<AuthUser>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  verifyEmail: (token: string) =>
    apiFetch<{ verified: true }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),

  resendVerification: (email: string) =>
    apiFetch<{ sent: true }>('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  login: (input: { email: string; password: string; rememberMe?: boolean; captchaToken?: string }) =>
    apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  completeDeviceLimitLogin: (input: {
    loginAttemptToken: string;
    disconnectSessionId: string;
  }) =>
    apiFetch<AuthUser>('/auth/login/device-limit', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  logout: () =>
    apiFetch<unknown>('/auth/logout', { method: 'POST' }),

  me: () => apiFetch<AuthUser>('/auth/me'),

  forgotPassword: (email: string) =>
    apiFetch<{ sent: true }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, newPassword: string) =>
    apiFetch<{ reset: true }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch<{ changed: true }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  listSessions: () => apiFetch<SessionItem[]>('/auth/sessions'),

  disconnectSession: (id: string) =>
    apiFetch<unknown>(`/auth/sessions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  deleteAccount: (confirmation: string) =>
    apiFetch<unknown>('/auth/account/delete', {
      method: 'POST',
      body: JSON.stringify({ confirmation }),
    }),
};