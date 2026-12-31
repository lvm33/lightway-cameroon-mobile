import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';

import { fontFamily } from '@/constants/tokens';

import { usePlan } from './plan';

const POLICES = {
  400: fontFamily.regular,
  500: fontFamily.medium,
  600: fontFamily.semiBold,
  700: fontFamily.bold,
} as const;

/** Hauteur de ligne d'Outfit : 1 au-dessus de la ligne de base, 0,26 au-dessous. */
export const INTERLIGNE = 1.26;

interface TexteProps {
  /** Position dans la boîte parente ; y est la ligne de base, comme dans les maquettes. */
  x: number;
  y: number;
  taille: number;
  poids: keyof typeof POLICES;
  couleur: string;
  /** Avec « milieu », x est le centre du texte et largeur est obligatoire. */
  ancre?: 'debut' | 'milieu';
  largeur?: number;
  children: ReactNode;
}

export function useStyleTexte(taille: number, poids: keyof typeof POLICES, couleur: string) {
  const { e } = usePlan();
  return {
    fontFamily: POLICES[poids],
    fontSize: taille * e,
    lineHeight: taille * INTERLIGNE * e,
    color: couleur,
    includeFontPadding: false,
    padding: 0,
  } satisfies TextStyle;
}

/** Texte sur une ligne, posé sur la ligne de base de la maquette. */
export function Texte({ x, y, taille, poids, couleur, ancre, largeur, children }: TexteProps) {
  const { e } = usePlan();
  const style = useStyleTexte(taille, poids, couleur);
  const milieu = ancre === 'milieu';
  return (
    <Text
      numberOfLines={1}
      // La mise en page suit la maquette ; l'agrandissement du système la ferait déborder.
      allowFontScaling={false}
      style={[
        style,
        {
          position: 'absolute',
          left: (milieu && largeur ? x - largeur / 2 : x) * e,
          top: (y - taille) * e,
          width: largeur === undefined ? undefined : largeur * e,
          textAlign: milieu ? 'center' : 'left',
        },
      ]}
    >
      {children}
    </Text>
  );
}
