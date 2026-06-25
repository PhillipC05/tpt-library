'use client';

import { ApiClient } from '@tpt/api-client';

export function getApiClient(token?: string): ApiClient {
  const baseUrl = process.env.NEXT_PUBLIC_ADMIN_API_URL?.replace('/api', '') ?? '';
  return new ApiClient({ baseUrl, token });
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tpt_admin_token');
}

export function getAuthedClient(): ApiClient {
  return getApiClient(getToken() ?? undefined);
}
