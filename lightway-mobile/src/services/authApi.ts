import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { publicClient } from '@/api/client';
import type { components } from '@/api/identite.schema';
import { deviceLanguage, errorMessage, isCodeErreur, type CodeErreur } from '@/i18n/errorMessages';

type Schemas = components['schemas'];

export type InscriptionInput = Schemas['InscriptionDto'];
export type ReinitialisationInput = Schemas['ReinitialisationDto'];
export type { CodeErreur };
export type Jetons = Schemas['JetonsDto'];
export type Utilisateur = Schemas['UtilisateurResumeDto'];
export type CanalCode = Schemas['CodeEnvoyeDto']['canal'];

/** Jetons conservés par l'application mobile (le serveur lui renvoie toujours le refreshToken). */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface FieldError {
  champ: string;
  message: string;
}

export class AuthApiError extends Error {
  readonly status: number;
  readonly code?: CodeErreur;
  /** Secondes à attendre avant de réessayer (en-tête Retry-After des réponses 429). */
  readonly retryAfter?: number;
  /** Détail par champ, pour le code VALIDATION. */
  readonly fieldErrors?: FieldError[];

  constructor(
    message: string,
    status: number,
    options: { code?: CodeErreur; retryAfter?: number; fieldErrors?: FieldError[] } = {},
  ) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = options.code;
    this.retryAfter = options.retryAfter;
    this.fieldErrors = options.fieldErrors;
  }
}

/** Transforme une réponse d'erreur RFC 9457 (application/problem+json) en AuthApiError. */
function toAuthError(problem: unknown, response: Response): AuthApiError {
  const body = (typeof problem === 'object' && problem !== null ? problem : {}) as {
    code?: unknown;
    title?: unknown;
    erreurs?: unknown;
  };
  const code = isCodeErreur(body.code) ? body.code : undefined;
  const title = typeof body.title === 'string' && body.title.length > 0 ? body.title : undefined;
  const retryAfter = Number(response.headers.get('Retry-After'));

  return new AuthApiError(code ? errorMessage(code) : (title ?? errorMessage('DEFAUT')), response.status, {
    code,
    retryAfter: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
    fieldErrors: Array.isArray(body.erreurs) ? (body.erreurs as FieldError[]) : undefined,
  });
}

/**
 * Attend un appel du client typé et renvoie ses données, ou lève une AuthApiError :
 * erreur renvoyée par le serveur, ou réseau indisponible (statut 0).
 */
async function call<T>(request: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  let result: { data?: T; error?: unknown; response: Response };
  try {
    result = await request;
  } catch {
    throw new AuthApiError(errorMessage('RESEAU'), 0);
  }
  if (!result.response.ok) {
    throw toAuthError(result.error, result.response);
  }
  return result.data as T;
}

/** Vérifie qu'une réponse de connexion contient les deux jetons attendus par le mobile. */
function toTokens(jetons: Jetons | undefined): AuthTokens {
  if (!jetons?.accessToken || !jetons.refreshToken) {
    throw new AuthApiError(errorMessage('REPONSE_INCOMPLETE'), 0);
  }
  return { accessToken: jetons.accessToken, refreshToken: jetons.refreshToken };
}

function getDeviceLabel(): string {
  const parts = [Device.modelName, Device.osName, Device.osVersion].filter(
    (part): part is string => typeof part === 'string' && part.length > 0,
  );
  return (parts.join(' – ') || Platform.OS).slice(0, 128);
}

// ------------------------------------------------------------------ inscription

/**
 * POST /register : crée le compte et envoie un code de vérification ; renvoie le canal utilisé.
 * Sans langue précisée, celle du téléphone est transmise : les codes arrivent dans cette langue.
 */
export async function register(input: InscriptionInput): Promise<CanalCode> {
  const body = { ...input, langue: input.langue ?? deviceLanguage() };
  const data = await call(publicClient.POST('/api/v1/auth/register', { body }));
  return data.canal;
}

/** POST /verify : valide le code reçu et connecte l'utilisateur. */
export async function verifyAccount(identifiant: string, code: string): Promise<AuthTokens> {
  const data = await call(
    publicClient.POST('/api/v1/auth/verify', {
      body: { identifiant, code, appareil: getDeviceLabel() },
    }),
  );
  return toTokens(data);
}

/** POST /verify/resend : envoie un nouveau code, qui remplace le précédent. */
export async function resendVerificationCode(identifiant: string): Promise<void> {
  await call(publicClient.POST('/api/v1/auth/verify/resend', { body: { identifiant } }));
}

// ------------------------------------------------------------------ connexion

/** Second facteur réservé aux administrateurs, qui passent par la plateforme web. */
function tokensConducteur(data: Schemas['JetonsDto'] | Schemas['SecondFacteurRequisDto']): AuthTokens {
  if ('secondFacteurRequis' in data) throw new AuthApiError(errorMessage('SECOND_FACTEUR'), 200);
  return toTokens(data);
}

/** POST /login : connexion par identifiant et mot de passe. */
export async function login(identifiant: string, motDePasse: string): Promise<AuthTokens> {
  const data = await call(
    publicClient.POST('/api/v1/auth/login', {
      body: { identifiant, motDePasse, appareil: getDeviceLabel() },
    }),
  );
  return tokensConducteur(data);
}

/**
 * POST /google : connexion, ou création du compte, avec l'idToken obtenu auprès de Google.
 * La langue du téléphone ne sert que si le compte est créé à cette occasion.
 */
export async function loginWithGoogle(idToken: string): Promise<AuthTokens> {
  const data = await call(
    publicClient.POST('/api/v1/auth/google', {
      body: { idToken, appareil: getDeviceLabel(), langue: deviceLanguage() },
    }),
  );
  return tokensConducteur(data);
}

/** POST /logout : ferme la session côté serveur (opération idempotente). */
export async function logout(refreshToken: string, partout = false): Promise<void> {
  await call(publicClient.POST('/api/v1/auth/logout', { body: { refreshToken, partout } }));
}

// ------------------------------------------------------------------ mot de passe

/** POST /password/forgot : la réponse est la même, que le compte existe ou non. */
export async function requestPasswordReset(identifiant: string): Promise<void> {
  await call(publicClient.POST('/api/v1/auth/password/forgot', { body: { identifiant } }));
}

/** POST /password/reset : change le mot de passe et ferme toutes les sessions. */
export async function resetPassword(input: ReinitialisationInput): Promise<void> {
  await call(publicClient.POST('/api/v1/auth/password/reset', { body: input }));
}
