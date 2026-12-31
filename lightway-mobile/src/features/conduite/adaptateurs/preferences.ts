import * as SecureStore from 'expo-secure-store';

import type { ThemeConduite } from '../carte/theme';

const CLE_THEME = 'lightway_theme_conduite';

/** Thème de la carte choisi par le conducteur ; nuit par défaut en conduite. */
export async function lireTheme(): Promise<ThemeConduite> {
  return (await SecureStore.getItemAsync(CLE_THEME)) === 'jour' ? 'jour' : 'nuit';
}

export const enregistrerTheme = (theme: ThemeConduite) =>
  SecureStore.setItemAsync(CLE_THEME, theme);
