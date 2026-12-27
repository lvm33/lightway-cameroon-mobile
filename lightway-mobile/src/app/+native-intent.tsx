/** Retour de la connexion Google : `com.anonymous.lightwaymobile:/oauthredirect?code=…`. */
const isOAuthRedirect = (path: string) => /[/:]oauthredirect\/?$/.test(path.split(/[?#]/)[0]);

/**
 * L'adresse de retour de Google est traitée par expo-auth-session, pas par une page : sans ce
 * filtre, Expo Router la prendrait pour une route et afficherait « Unmatched Route ».
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): string | null {
  if (!isOAuthRedirect(path)) return path;
  // Application ouverte : on reste sur l'écran courant. Relancée par ce lien : on part de l'accueil.
  return initial ? '/' : null;
}
