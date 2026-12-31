import {
  AuthApiError,
  login,
  loginWithGoogle,
  logout,
  register,
  requestPasswordReset,
  verifyAccount,
} from '../authApi';
import { deviceLanguage } from '@/i18n/errorMessages';
import { fetchMock, JETONS, json, sentRequest } from '../../../test/http';

beforeEach(() => fetchMock.mockReset());

const probleme = (status: number, code: string, extra: Record<string, unknown> = {}) => ({
  type: '/erreurs/x',
  title: 'Titre',
  status,
  code,
  traceId: 't',
  ...extra,
});

describe('login', () => {
  it('envoie identifiant, mot de passe et appareil, sans jeton, et renvoie les jetons', async () => {
    fetchMock.mockResolvedValueOnce(json(200, JETONS));

    const jetons = await login('aicha.ndong@exemple.cm', 'secret');

    expect(jetons).toEqual({ accessToken: 'jwt-acces', refreshToken: JETONS.refreshToken });
    const req = sentRequest();
    expect(req.method).toBe('POST');
    expect(new URL(req.url).pathname).toBe('/api/v1/auth/login');
    expect(req.headers.get('Authorization')).toBeNull();
    expect(await req.json()).toEqual({
      identifiant: 'aicha.ndong@exemple.cm',
      motDePasse: 'secret',
      appareil: 'Pixel 7 – Android – 14',
    });
  });

  it('transforme un 401 RFC 9457 en AuthApiError avec son code', async () => {
    fetchMock.mockResolvedValueOnce(json(401, probleme(401, 'IDENTIFIANTS_INCORRECTS')));

    await expect(login('a@b.cm', 'x')).rejects.toMatchObject({
      name: 'AuthApiError',
      status: 401,
      code: 'IDENTIFIANTS_INCORRECTS',
    });
  });

  it('lit le délai Retry-After d’un 429', async () => {
    fetchMock.mockResolvedValueOnce(
      json(429, probleme(429, 'TROP_DE_TENTATIVES'), { 'Retry-After': '900' }),
    );

    const erreur = await login('a@b.cm', 'x').catch((e: unknown) => e);
    expect(erreur).toBeInstanceOf(AuthApiError);
    expect((erreur as AuthApiError).code).toBe('TROP_DE_TENTATIVES');
    expect((erreur as AuthApiError).retryAfter).toBe(900);
  });

  it('refuse le second facteur, réservé à la plateforme web', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { secondFacteurRequis: true, canal: 'EMAIL' }));
    await expect(login('admin@lightway.cm', 'x')).rejects.toBeInstanceOf(AuthApiError);
  });

  it('signale un réseau indisponible avec le statut 0', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(login('a@b.cm', 'x')).rejects.toMatchObject({ status: 0 });
  });
});

describe('loginWithGoogle', () => {
  it('envoie l’idToken, l’appareil et la langue du téléphone, sans jeton, et renvoie les jetons', async () => {
    fetchMock.mockResolvedValueOnce(json(200, JETONS));

    const jetons = await loginWithGoogle('id-token-google');

    expect(jetons).toEqual({ accessToken: 'jwt-acces', refreshToken: JETONS.refreshToken });
    const req = sentRequest();
    expect(req.method).toBe('POST');
    expect(new URL(req.url).pathname).toBe('/api/v1/auth/google');
    expect(req.headers.get('Authorization')).toBeNull();
    expect(await req.json()).toEqual({
      idToken: 'id-token-google',
      appareil: 'Pixel 7 – Android – 14',
      langue: deviceLanguage(),
    });
  });

  it('renvoie un administrateur vers la plateforme web, sans ouvrir de session', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { secondFacteurRequis: true, canal: 'EMAIL' }));

    await expect(loginWithGoogle('id-token-admin')).rejects.toMatchObject({
      name: 'AuthApiError',
      message: 'Ce compte doit se connecter depuis la plateforme web.',
    });
  });

  it('transforme un 401 JETON_GOOGLE_INVALIDE en AuthApiError avec son code', async () => {
    fetchMock.mockResolvedValueOnce(json(401, probleme(401, 'JETON_GOOGLE_INVALIDE')));

    await expect(loginWithGoogle('jeton-casse')).rejects.toMatchObject({
      name: 'AuthApiError',
      status: 401,
      code: 'JETON_GOOGLE_INVALIDE',
    });
  });
});

describe('autres routes', () => {
  const saisie = {
    nom: 'Ndong',
    prenom: 'Aïcha',
    identifiant: '+237690000000',
    motDePasse: 'Lightway2026',
    accepteConditions: true as const,
    consentementLocalisation: false,
  };

  it('register renvoie le canal du code et transmet la langue du téléphone', async () => {
    fetchMock.mockResolvedValueOnce(json(201, { canal: 'SMS' }));
    await expect(register(saisie)).resolves.toBe('SMS');
    expect(await sentRequest().json()).toEqual({ ...saisie, langue: deviceLanguage() });
  });

  it('register garde une langue choisie explicitement', async () => {
    fetchMock.mockResolvedValueOnce(json(201, { canal: 'SMS' }));
    await register({ ...saisie, langue: 'en' });
    expect((await sentRequest().json()).langue).toBe('en');
  });

  it('register transmet IDENTIFIANT_EXISTANT et le détail des erreurs de validation', async () => {
    fetchMock.mockResolvedValueOnce(json(409, probleme(409, 'IDENTIFIANT_EXISTANT')));
    await expect(register(saisie)).rejects.toMatchObject({ status: 409, code: 'IDENTIFIANT_EXISTANT' });

    fetchMock.mockResolvedValueOnce(
      json(400, probleme(400, 'VALIDATION', { erreurs: [{ champ: 'identifiant', message: 'invalide' }] })),
    );
    await expect(register(saisie)).rejects.toMatchObject({
      code: 'VALIDATION',
      fieldErrors: [{ champ: 'identifiant', message: 'invalide' }],
    });
  });

  it('verifyAccount transmet le code et renvoie les jetons', async () => {
    fetchMock.mockResolvedValueOnce(json(200, JETONS));
    await expect(verifyAccount('+237690000000', '482913')).resolves.toMatchObject({
      accessToken: 'jwt-acces',
    });
    expect(await sentRequest().json()).toMatchObject({ identifiant: '+237690000000', code: '482913' });
  });

  it('accepte les réponses sans corps (202, 204)', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 202 }));
    await expect(requestPasswordReset('a@b.cm')).resolves.toBeUndefined();

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(logout(JETONS.refreshToken)).resolves.toBeUndefined();
    expect(await sentRequest(1).json()).toEqual({ refreshToken: JETONS.refreshToken, partout: false });
  });
});
