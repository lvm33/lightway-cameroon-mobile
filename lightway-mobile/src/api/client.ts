import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from './identite.schema';
import {
  clearSessionTokens,
  getAccessToken,
  getRefreshToken,
  saveSessionTokens,
} from '@/services/sessionStorage';

/**
 * Adresse du microservice « Identité et accès ».
 * En développement, `npm run api:mock` lance Prism sur le port 4010 : voir le README.
 */
export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? 'https://api.lightway.cm'
).replace(/\/$/, '');

/** Préfixe des routes d'authentification : elles ne portent jamais le jeton d'accès. */
const AUTH_PREFIX = '/api/v1/auth/';

/**
 * Client sans jeton, pour les routes publiques de /api/v1/auth (inscription, connexion,
 * renouvellement…). Aucun middleware : un 401 y est une réponse métier, pas une session expirée.
 */
export const publicClient = createClient<paths>({ baseUrl: API_BASE_URL });

let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

/** Appelé quand la session ne peut plus être renouvelée : l'application déconnecte l'utilisateur. */
export function setOnUnauthorized(cb: (() => void) | null) {
  onUnauthorizedCallback = cb;
}

/**
 * Renouvelle la paire de jetons (POST /api/v1/auth/refresh, rotation à chaque appel).
 * Les appels simultanés partagent la même requête : un seul /refresh à la fois, sinon la
 * détection de réutilisation du serveur révoquerait toute la famille de jetons.
 */
export function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      await clearSessionTokens();
      return null;
    }

    try {
      const { data } = await publicClient.POST('/api/v1/auth/refresh', {
        body: { refreshToken },
      });

      if (!data?.accessToken || !data.refreshToken) {
        await clearSessionTokens();
        return null;
      }

      await saveSessionTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      return data.accessToken;
    } catch {
      // Réseau indisponible : on garde les jetons, la prochaine requête retentera.
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/** Copies des requêtes envoyées, pour les rejouer après un renouvellement (un corps ne se lit qu'une fois). */
const pendingRequests = new Map<string, Request>();

const authMiddleware: Middleware = {
  async onRequest({ request, id }) {
    const token = await getAccessToken();
    if (token && !request.headers.has('Authorization')) {
      request.headers.set('Authorization', `Bearer ${token}`);
    }
    pendingRequests.set(id, request.clone());
    return request;
  },

  async onResponse({ request, response, id }) {
    const original = pendingRequests.get(id);
    pendingRequests.delete(id);

    if (response.status !== 401 || new URL(request.url).pathname.startsWith(AUTH_PREFIX)) {
      return response;
    }

    const newToken = await refreshAccessToken();
    if (!newToken || !original) {
      onUnauthorizedCallback?.();
      return response;
    }

    // Nouvel essai, une seule fois, avec le jeton renouvelé.
    original.headers.set('Authorization', `Bearer ${newToken}`);
    return fetch(original);
  },

  onError({ id }) {
    pendingRequests.delete(id);
  },
};

/** Client pour les routes protégées : ajoute le jeton d'accès et le renouvelle sur un 401. */
export const apiClient = createClient<paths>({ baseUrl: API_BASE_URL });
apiClient.use(authMiddleware);
