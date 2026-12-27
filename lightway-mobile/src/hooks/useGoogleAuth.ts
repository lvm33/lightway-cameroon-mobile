import { useCallback } from 'react';
import {
  exchangeCodeAsync,
  ResponseType,
  type AuthSessionResult,
} from 'expo-auth-session';
import { discovery, useAuthRequest } from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';
const ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '';
const IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

const SCOPES = ['openid', 'email', 'profile'];

/** Vrai si un client est configuré pour la plateforme courante (sinon Google refuserait la demande). */
export const isGoogleSignInConfigured = Boolean(getClientId());

export function googleSignInSetupError(): string {
  return 'La connexion Google n’est pas encore configurée sur cette application.';
}

function getClientId(): string {
  if (Platform.OS === 'android') {
    return ANDROID_CLIENT_ID || WEB_CLIENT_ID;
  }
  if (Platform.OS === 'ios') {
    return IOS_CLIENT_ID || WEB_CLIENT_ID;
  }
  return WEB_CLIENT_ID;
}

export function useGoogleAuth() {
  const [request, , promptAsync] = useAuthRequest(
    {
      clientId: getClientId() || 'google-client-id-not-configured',
      androidClientId: ANDROID_CLIENT_ID || undefined,
      iosClientId: IOS_CLIENT_ID || undefined,
      webClientId: WEB_CLIENT_ID || undefined,
      scopes: SCOPES,
      responseType: Platform.OS === 'web' ? ResponseType.IdToken : ResponseType.Code,
      // L'auto-échange du hook est invisible pour l'appelant et consommerait le code
      // (à usage unique) en concurrence avec l'échange manuel ci-dessous.
      shouldAutoExchangeCode: false,
      selectAccount: true,
    },
    {
      native: 'com.anonymous.lightwaymobile:/oauthredirect',
      path: 'oauthredirect',
    },
  );

  const getIdTokenFromResult = useCallback(
    async (result: AuthSessionResult): Promise<string | null> => {
      if (result.type !== 'success') {
        return null;
      }

      const directToken = result.params?.id_token;
      if (typeof directToken === 'string' && directToken.length > 0) {
        return directToken;
      }

      const authenticationToken = result.authentication?.idToken;
      if (typeof authenticationToken === 'string' && authenticationToken.length > 0) {
        return authenticationToken;
      }

      const code = result.params?.code;
      if (code && request) {
        const tokens = await exchangeCodeAsync(
          {
            clientId: getClientId(),
            code,
            redirectUri: request.redirectUri,
            scopes: SCOPES,
            extraParams: { code_verifier: request.codeVerifier ?? '' },
          },
          discovery,
        );
        return tokens.idToken ?? null;
      }

      return null;
    },
    [request],
  );

  return { request, promptAsync, getIdTokenFromResult };
}
