import { apiClient, refreshAccessToken, setOnUnauthorized } from '../client';
import { getAccessToken, getRefreshToken, saveSessionTokens } from '@/services/sessionStorage';
import { fetchMock, JETONS, json, sentRequest } from '../../../test/http';

const NOUVEAU = { ...JETONS, accessToken: 'jwt-nouveau', refreshToken: 'n'.repeat(43) };
// Le contrat d'identité n'a pas encore de route protégée : on en simule une.
const protege = apiClient as unknown as {
  POST: (path: string, init: { body: unknown }) => Promise<{ response: Response }>;
};
const ROUTE_PROTEGEE = '/api/v1/utilisateurs/moi/preferences';

const refus = (code: string) => json(401, { type: '/x', title: 'x', status: 401, code, traceId: 't' });

beforeEach(async () => {
  fetchMock.mockReset();
  await saveSessionTokens({ accessToken: 'jwt-ancien', refreshToken: JETONS.refreshToken });
});

describe('refreshAccessToken', () => {
  it('ne lance qu’un seul /refresh pour des appels simultanés et enregistre les nouveaux jetons', async () => {
    fetchMock.mockResolvedValueOnce(json(200, NOUVEAU));

    const [a, b] = await Promise.all([refreshAccessToken(), refreshAccessToken()]);

    expect(a).toBe('jwt-nouveau');
    expect(b).toBe('jwt-nouveau');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(new URL(sentRequest().url).pathname).toBe('/api/v1/auth/refresh');
    expect(await sentRequest().json()).toEqual({ refreshToken: JETONS.refreshToken });
    expect(await getRefreshToken()).toBe(NOUVEAU.refreshToken);
  });

  it('efface la session si le serveur refuse le jeton', async () => {
    fetchMock.mockResolvedValueOnce(refus('SESSION_EXPIREE'));

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(await getAccessToken()).toBeNull();
  });

  it('garde la session si le réseau est indisponible', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(await getAccessToken()).toBe('jwt-ancien');
  });
});

describe('apiClient', () => {
  it('ajoute le jeton, le renouvelle sur un 401 puis rejoue la requête avec son corps', async () => {
    fetchMock
      .mockResolvedValueOnce(refus('NON_AUTHENTIFIE'))
      .mockResolvedValueOnce(json(200, NOUVEAU))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    const { response } = await protege.POST(ROUTE_PROTEGEE, { body: { langue: 'fr' } });

    expect(response.status).toBe(204);
    expect(sentRequest(0).headers.get('Authorization')).toBe('Bearer jwt-ancien');
    const rejouee = sentRequest(2);
    expect(rejouee.headers.get('Authorization')).toBe('Bearer jwt-nouveau');
    expect(await rejouee.json()).toEqual({ langue: 'fr' });
  });

  it('prévient l’application quand la session ne peut pas être renouvelée', async () => {
    const onUnauthorized = jest.fn();
    setOnUnauthorized(onUnauthorized);
    fetchMock.mockResolvedValueOnce(refus('NON_AUTHENTIFIE')).mockResolvedValueOnce(refus('SESSION_EXPIREE'));

    const { response } = await protege.POST(ROUTE_PROTEGEE, { body: {} });

    expect(response.status).toBe(401);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    setOnUnauthorized(null);
  });

  it('ne renouvelle pas la session sur un 401 d’une route /api/v1/auth', async () => {
    fetchMock.mockResolvedValueOnce(refus('IDENTIFIANTS_INCORRECTS'));

    const { response } = await apiClient.POST('/api/v1/auth/logout', { body: {} });

    expect(response.status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
