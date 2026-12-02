import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { setOnUnauthorized } from '@/api/client';
import { logout as logoutOnServer } from '@/services/authApi';
import {
  clearSessionTokens,
  getAccessToken,
  getRefreshToken,
  saveSessionTokens,
  type SessionTokens,
} from '@/services/sessionStorage';

interface AuthContextValue {
  isReady: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  setSession: (tokens: SessionTokens) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  const logout = useCallback(async () => {
    // Ferme d'abord la session côté serveur (révocation du refreshToken), sans bloquer
    // la déconnexion locale si le réseau est indisponible.
    const refreshToken = await getRefreshToken().catch(() => null);
    if (refreshToken) {
      await logoutOnServer(refreshToken).catch(() => undefined);
    }
    await clearSessionTokens();
    setIsAuthenticated(false);
    setIsGuest(false);
  }, []);

  useEffect(() => {
    let mounted = true;

    setOnUnauthorized(() => {
      void logout();
    });

    (async () => {
      try {
        const token = await getAccessToken();
        if (mounted && token) {
          setIsAuthenticated(true);
          setIsGuest(false);
        }
      } catch {
        // Stockage indisponible : on reste simplement déconnecté.
      } finally {
        if (mounted) {
          setIsReady(true);
        }
      }
    })();

    return () => {
      mounted = false;
      setOnUnauthorized(null);
    };
  }, [logout]);

  const setSession = useCallback(async (tokens: SessionTokens) => {
    await saveSessionTokens(tokens);
    setIsAuthenticated(true);
    setIsGuest(false);
  }, []);

  const continueAsGuest = useCallback(async () => {
    await clearSessionTokens();
    setIsAuthenticated(false);
    setIsGuest(true);
  }, []);

  const value = useMemo(
    () => ({
      isReady,
      isAuthenticated,
      isGuest,
      setSession,
      continueAsGuest,
      logout,
    }),
    [isReady, isAuthenticated, isGuest, setSession, continueAsGuest, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé à l’intérieur de AuthProvider');
  }
  return ctx;
}