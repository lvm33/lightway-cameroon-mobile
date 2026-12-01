const ACCESS_TOKEN_KEY = 'lightway_access_token';
const REFRESH_TOKEN_KEY = 'lightway_refresh_token';

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

function readValue(key: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeValue(key: string, value: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, value);
  } catch {
    // Stockage local indisponible : session non persistée.
  }
}

function removeValue(key: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(key);
  } catch {
    // Stockage local indisponible : rien à nettoyer.
  }
}

export async function saveSessionTokens(tokens: SessionTokens): Promise<void> {
  writeValue(ACCESS_TOKEN_KEY, tokens.accessToken);
  writeValue(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export async function getAccessToken(): Promise<string | null> {
  return readValue(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return readValue(REFRESH_TOKEN_KEY);
}

export async function clearSessionTokens(): Promise<void> {
  removeValue(ACCESS_TOKEN_KEY);
  removeValue(REFRESH_TOKEN_KEY);
}
