import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from './schema';
import {
  clearSessionTokens,
  getAccessToken,
  getRefreshToken,
  saveSessionTokens,
} from '@/services/sessionStorage';

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'https://api.lightway.cm';

let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setOnUnauthorized(cb: (() => void) | null) {
  onUnauthorizedCallback = cb;
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const currentRefresh = await getRefreshToken();
    if (!currentRefresh) {
      await clearSessionTokens();
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: currentRefresh }),
      });

      if (!response.ok) {
        await clearSessionTokens();
        return null;
      }

      const data = (await response.json()) as {
        accessToken?: string;
        refreshToken?: string;
      };

      if (!data.accessToken) {
        await clearSessionTokens();
        return null;
      }

      await saveSessionTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? currentRefresh,
      });

      return data.accessToken;
    } catch {
      await clearSessionTokens();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

const authMiddleware: Middleware = {
  async onRequest({ request }) {
    const token = await getAccessToken();
    if (token && !request.headers.has('Authorization')) {
      request.headers.set('Authorization', `Bearer ${token}`);
    }
    return request;
  },
  async onResponse({ request, response }) {
    if (response.status !== 401 || request.url.includes('/auth/refresh')) {
      return response;
    }

    const newToken = await refreshAccessToken();
    if (!newToken) {
      onUnauthorizedCallback?.();
      return response;
    }

    const retryRequest = new Request(request, {
      headers: new Headers(request.headers),
    });
    retryRequest.headers.set('Authorization', `Bearer ${newToken}`);
    return fetch(retryRequest);
  },
};

export const apiClient = createClient<paths>({
  baseUrl: API_BASE_URL,
});

apiClient.use(authMiddleware);