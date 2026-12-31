import type { ThemeConduite } from '../carte/theme';

const CLE_THEME = 'lightway_theme_conduite';

export async function lireTheme(): Promise<ThemeConduite> {
  try {
    return localStorage.getItem(CLE_THEME) === 'jour' ? 'jour' : 'nuit';
  } catch {
    return 'nuit';
  }
}

export async function enregistrerTheme(theme: ThemeConduite): Promise<void> {
  try {
    localStorage.setItem(CLE_THEME, theme);
  } catch {
    // Stockage indisponible : le choix vaut jusqu'au prochain chargement.
  }
}
