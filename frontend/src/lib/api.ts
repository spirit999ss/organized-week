const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api/v1';

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
  request_id?: string;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error: ApiError = body?.error ?? {
      code: 'UNKNOWN',
      message: 'An unexpected error occurred',
    };
    throw error;
  }
  return (body?.data ?? body) as T;
}


export async function apiFetchFull<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error: ApiError = body?.error ?? {
      code: 'UNKNOWN',
      message: 'An unexpected error occurred',
    };
    throw error;
  }
  return body as T;
}
