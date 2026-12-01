import * as Device from 'expo-device';
import { Platform } from 'react-native';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? 'https://api.lightway.cm'
).replace(/\/$/, '');
const AUTH_URL = `${API_BASE_URL}/api/v1/auth`;

const ERROR_MESSAGES: Record<string, string> = {
  VALIDATION: 'Veuillez vérifier les informations saisies.',
  IDENTIFIANTS_INCORRECTS: 'Identifiant ou mot de passe incorrect.',
  COMPTE_NON_VERIFIE: 'Veuillez vérifier votre compte avant de vous connecter.',
  COMPTE_SUSPENDU: 'Ce compte est suspendu. Contactez le support.',
  JETON_GOOGLE_INVALIDE: 'La connexion Google est invalide ou a expiré. Réessayez.',
  CODE_INVALIDE: 'Ce code est incorrect. Vérifiez-le et réessayez.',
  CODE_EXPIRE: 'Ce code a expiré. Demandez-en un nouveau.',
  MOT_DE_PASSE_FAIBLE:
    'Le mot de passe doit contenir 10 caractères, une majuscule, une minuscule et un chiffre.',
  TROP_DE_TENTATIVES: 'Trop de tentatives. Veuillez réessayer plus tard.',
  IDENTIFIANT_EXISTANT: 'Cet identifiant est déjà utilisé.',
  SESSION_EXPIREE: 'Votre session a expiré. Veuillez vous reconnecter.',
  ERREUR_INTERNE: 'Une erreur est survenue. Veuillez réessayer.',
};

export class AuthApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly retryAfter?: number;

  constructor(message: string, status: number, code?: string, retryAfter?: number) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

interface Problem {
  code?: unknown;
  title?: unknown;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${AUTH_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthApiError(
      'Impossible de contacter le serveur. Vérifiez votre connexion.',
      0,
    );
  }

  if (response.ok) {
    if (response.status === 204) {
      return undefined as T;
    }
    try {
      return (await response.json()) as T;
    } catch {
      return undefined as T;
    }
  }

  let problem: Problem = {};
  try {
    const payload: unknown = await response.json();
    if (typeof payload === 'object' && payload !== null) {
      problem = payload as Problem;
    }
  } catch {
    // Le serveur n'a pas renvoyé de corps JSON exploitable.
  }

  const code = typeof problem.code === 'string' ? problem.code : undefined;
  const fallback =
    typeof problem.title === 'string' && problem.title.length > 0
      ? problem.title
      : 'Une erreur est survenue. Veuillez réessayer.';
  const retryHeader = response.headers.get('Retry-After');
  const retryAfter = retryHeader ? Number(retryHeader) : undefined;

  throw new AuthApiError(
    code ? (ERROR_MESSAGES[code] ?? fallback) : fallback,
    response.status,
    code,
    Number.isFinite(retryAfter) ? retryAfter : undefined,
  );
}

function getDeviceLabel(): string {
  const parts = [Device.modelName, Device.osName, Device.osVersion].filter(
    (part): part is string => typeof part === 'string' && part.length > 0,
  );
  const label = parts.join(' – ');
  return (label || Platform.OS).slice(0, 128);
}

export function requestPasswordReset(identifiant: string): Promise<void> {
  return postJson<void>('/password/forgot', { identifiant });
}

export function resetPassword(input: {
  identifiant: string;
  code: string;
  nouveauMotDePasse: string;
}): Promise<void> {
  return postJson<void>('/password/reset', input);
}

export async function loginWithGoogle(idToken: string): Promise<AuthTokens> {
  const tokens = await postJson<Partial<AuthTokens>>('/google', {
    idToken,
    appareil: getDeviceLabel(),
  });

  if (
    !tokens ||
    typeof tokens.accessToken !== 'string' ||
    typeof tokens.refreshToken !== 'string'
  ) {
    throw new AuthApiError(
      'La réponse de connexion Google est incomplète. Réessayez.',
      0,
    );
  }

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}
