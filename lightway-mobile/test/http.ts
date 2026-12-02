/** Réponse JSON simulée (application/problem+json pour les erreurs, comme le serveur). */
export function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  const type = status >= 400 ? 'application/problem+json' : 'application/json';
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': type, ...headers } });
}

export const fetchMock = globalThis.fetch as jest.Mock;

/** Requête reçue par fetch lors du n-ième appel. */
export function sentRequest(n = 0): Request {
  return fetchMock.mock.calls[n][0] as Request;
}

export const JETONS = {
  accessToken: 'jwt-acces',
  refreshToken: 'r'.repeat(43),
  tokenType: 'Bearer',
  expiresIn: 900,
  utilisateur: {
    id: '497f6eca-6276-4993-bfeb-53cbbbba6f08',
    nom: 'Ndong',
    prenom: 'Aïcha',
    role: 'CONDUCTEUR',
    emailVerifie: true,
  },
};
