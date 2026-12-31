import type { FamillePoint } from '../domaine/types';

export type ThemeConduite = 'nuit' | 'jour';

/** Couleurs de l'interface de conduite (guide UI, écrans 09 et 22 des maquettes). */
export const INTERFACE = {
  nuit: {
    surface: '#1A1A1A',
    bordure: '#333333',
    carteManoeuvre: '#000000',
    bordureManoeuvre: '#262626',
    texte: '#FFFFFF',
    secondaire: '#A3A3A3',
    bouton: '#262626',
    piste: '#262626',
    poignee: '#333333',
  },
  jour: {
    surface: '#FFFFFF',
    bordure: '#D9D9D9',
    carteManoeuvre: '#FFFFFF',
    bordureManoeuvre: '#D9D9D9',
    texte: '#000000',
    secondaire: '#5F5F5F',
    bouton: '#F2F2F2',
    piste: '#D9D9D9',
    poignee: '#D9D9D9',
  },
} as const satisfies Record<ThemeConduite, Record<string, string>>;

export type CouleursInterface = Record<keyof (typeof INTERFACE)['nuit'], string>;

export const ORANGE = '#FA7E02';
export const NOIR = '#000000';
export const BLANC = '#FFFFFF';
export const JAUNE_GPS = '#F5C518';
export const ROUGE_LIMITE = '#D92D20';

/** Couleur de fond et couleur d'icône de chaque famille de points. */
export const FAMILLES: Record<FamillePoint, { fond: string; icone: string }> = {
  accident: { fond: '#D92D20', icone: BLANC },
  travaux: { fond: '#F5C518', icone: NOIR },
  controle: { fond: '#8B5CF6', icone: BLANC },
  infra: { fond: '#3D8BFD', icone: NOIR },
  relief: { fond: '#14B8A6', icone: NOIR },
  sensible: { fond: '#2FB36B', icone: NOIR },
};
