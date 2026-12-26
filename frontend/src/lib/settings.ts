import { apiFetch } from './api';

export interface SettingsData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  languagePreference: 'en' | 'es' | null;
  themePreference: 'light' | 'dark';
  timezone: string | null;
  notificationsOptional: boolean;
  pushNotificationsEnabled: boolean;
  profilePictureImageId: string | null;
  profilePictureAvatarKey: string | null;
  profilePictureUrl: string | null;
}

export interface UpdatePreferencesInput {
  language?: 'en' | 'es';
  theme?: 'light' | 'dark';
  timezone?: string;
  notificationsOptional?: boolean;
  pushNotificationsEnabled?: boolean;
}

export interface ResetInput {
  modules: string[];
  confirmation: 'RESET';
}

export interface ResetResponse {
  reset: true;
  cleared: Record<string, number>;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api/v1';

export const settingsApi = {
  get: () => apiFetch<SettingsData>('/settings'),

  updatePreferences: (input: UpdatePreferencesInput) =>
    apiFetch<SettingsData>('/settings/preferences', {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  setAvatar: (avatarKey: string) =>
    apiFetch<SettingsData>('/settings/profile/avatar', {
      method: 'PUT',
      body: JSON.stringify({ avatarKey }),
    }),

  uploadProfilePicture: async (file: File): Promise<SettingsData> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE_URL}/settings/profile/picture`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = body?.error ?? {
        code: 'UNKNOWN',
        message: 'Upload failed',
      };
      throw error;
    }
    return (body?.data ?? body) as SettingsData;
  },

  deleteProfilePicture: () =>
    apiFetch<SettingsData>('/settings/profile/picture', {
      method: 'DELETE',
    }),

  reset: (input: ResetInput) =>
    apiFetch<ResetResponse>('/settings/reset', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
};

/**
 * Build a fully-qualified URL for API-served asset paths
 * (e.g. /api/v1/images/:id) so they can be used in <img src>.
 */
export function apiAssetUrl(path: string): string {
  const match = API_BASE_URL.match(/^https?:\/\/[^/]+/);
  const origin = match ? match[0] : '';
  return `${origin}${path}`;
}