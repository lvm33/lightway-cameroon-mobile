/**
 * Repères des maquettes « photo de route » (design/maquettes-auth, fichiers 11 à 22).
 * Toutes les coordonnées des écrans d'authentification sont exprimées dans ce cadre de
 * 360 × 800 px, puis multipliées par l'échelle de l'écran (largeur / 360).
 */
export const MW = 360;
export const MH = 800;
/** Marge gauche et largeur utile des champs et boutons. */
export const X0 = 24;
export const FW = 312;

export const C = {
  primary: '#FA7E02',
  black: '#000000',
  white: '#FFFFFF',
  surfaceHi: '#262626',
  border: '#333333',
  text2: '#A3A3A3',
  grey: '#8A8A8A',
  error: '#D92D20',
  success: '#2FB36B',
  warning: '#F5C518',
  info: '#3D8BFD',
  field: '#161616',
  fieldBorder: '#2A2A2A',
  disabledBg: '#4A2C0C',
  disabledFg: '#8A6A45',
  lockBg: '#2A1413',
} as const;

export type Weight = 400 | 500 | 600 | 700;

export const FONT: Record<Weight, string> = {
  400: 'Outfit_400Regular',
  500: 'Outfit_500Medium',
  600: 'Outfit_600SemiBold',
  700: 'Outfit_700Bold',
};

/**
 * Métriques d'Outfit : ascendante 1,00 em, descendante 0,26 em, sans interligne.
 * Avec une hauteur de ligne de 1,26 em, la ligne de base tombe à 1 em du haut de la boîte :
 * c'est ce qui permet de placer un texte sur la ligne de base indiquée par la maquette.
 */
export const LINE = 1.26;
