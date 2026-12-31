import { useSyncExternalStore } from 'react';

import { enregistrerTheme, lireTheme } from '../adaptateurs/preferences';
import type { ThemeConduite } from '../carte/theme';

// Un seul état pour toute l'application : un écran de conduite resté ouvert suit les réglages.
let theme: ThemeConduite = 'nuit';
let lecture: Promise<void> | null = null;
let choisi = false;
const abonnes = new Set<() => void>();

function changer(suivant: ThemeConduite) {
  theme = suivant;
  abonnes.forEach((prevenir) => prevenir());
}

function abonner(prevenir: () => void) {
  abonnes.add(prevenir);
  lecture ??= lireTheme().then(
    // Un choix fait pendant la lecture l'emporte sur la valeur enregistrée.
    (lu) => {
      if (!choisi) changer(lu);
    },
    () => {},
  );
  return () => {
    abonnes.delete(prevenir);
  };
}

function basculer() {
  choisi = true;
  changer(theme === 'nuit' ? 'jour' : 'nuit');
  enregistrerTheme(theme).catch(() => {});
}

/** Thème de la carte, conservé d'une ouverture à l'autre. */
export function useThemeConduite() {
  const actuel = useSyncExternalStore<ThemeConduite>(
    abonner,
    () => theme,
    () => 'nuit',
  );
  return { theme: actuel, basculer };
}
