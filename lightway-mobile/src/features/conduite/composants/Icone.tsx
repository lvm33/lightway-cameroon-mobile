import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import type { CategoriePoint, Etape } from '../domaine/types';
import { usePlan } from './plan';

/** Icônes linéaires 24 × 24 des maquettes ; muet et manœuvres ajoutées dans le même trait. */
const TOURNER = (
  <>
    <Path d="M7 21V12a4 4 0 0 1 4-4h8" />
    <Path d="M15 4l4 4-4 4" />
  </>
);
const LEGER = (
  <>
    <Path d="M8 21v-6a5 5 0 0 1 1.5-3.5L17 4" />
    <Path d="M11 4h6v6" />
  </>
);
const FRANC = (
  <>
    <Path d="M6 21V7a3 3 0 0 1 5.1-2.1L18 12" />
    <Path d="M18 6v6h-6" />
  </>
);
const VEHICULE_VERS = (
  <>
    <Path d="M12 21v-5" />
    <Circle cx="12" cy="11.5" r="4.5" />
    <Path d="M15.5 8.5 20 4" />
    <Path d="M15.5 4H20v4.5" />
  </>
);
const miroir = (dessin: ReactNode) => <G transform="translate(24 0) scale(-1 1)">{dessin}</G>;
const HAUT_PARLEUR = <Path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />;

const ICONES = {
  recherche: (
    <>
      <Circle cx="11" cy="11" r="7" />
      <Path d="M20.5 20.5 16 16" />
    </>
  ),
  micro: (
    <>
      <Rect x="9" y="3" width="6" height="11" rx="3" />
      <Path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
      <Path d="M12 17.5V21" />
    </>
  ),
  recentrer: (
    <>
      <Circle cx="12" cy="12" r="7" />
      <Circle cx="12" cy="12" r="2.5" />
      <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
  accueil: (
    <>
      <Path d="M3.5 10.5 12 3.5l8.5 7" />
      <Path d="M5.5 9v11.5h4.5v-6h4v6h4.5V9" />
    </>
  ),
  fermer: <Path d="M6 6l12 12M18 6 6 18" />,
  voix: (
    <>
      {HAUT_PARLEUR}
      <Path d="M15.5 9a4 4 0 0 1 0 6" />
      <Path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  muet: (
    <>
      {HAUT_PARLEUR}
      <Path d="M16 9.5l5 5M21 9.5l-5 5" />
    </>
  ),
  gpsPerdu: (
    <>
      <Circle cx="12" cy="12" r="7" />
      <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      <Path d="M4 4l16 16" />
    </>
  ),
  danger: (
    <>
      <Path d="M12 4 2.8 19.5h18.4z" />
      <Path d="M12 10v4.5" />
      <Path d="M12 17.3h.01" />
    </>
  ),
  toutDroit: (
    <>
      <Path d="M12 21V4" />
      <Path d="M6.5 9.5 12 4l5.5 5.5" />
    </>
  ),
  droite: TOURNER,
  gauche: miroir(TOURNER),
  legerDroite: LEGER,
  legerGauche: miroir(LEGER),
  francDroite: FRANC,
  francGauche: miroir(FRANC),
  demiTour: (
    <>
      <Path d="M7 21V9a5 5 0 0 1 10 0v7" />
      <Path d="M13 12l4 4 4-4" />
    </>
  ),
  rondPoint: VEHICULE_VERS,
  arrivee: (
    <>
      <Path d="M5 21V4" />
      <Path d="M5 4h11l-2 4 2 4H5" />
    </>
  ),
  peage: (
    <>
      <Path d="M4 20V7l4-3 4 3v13" />
      <Path d="M6.5 10h3" />
      <Path d="M12 11h9" />
      <Path d="M2.5 20h19" />
      <Path d="M15 11v-1.5M18 11v-1.5" />
    </>
  ),
  controle: (
    <>
      <Path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z" />
      <Path d="M9 12l2 2 4-4" />
    </>
  ),
  virage: (
    <>
      <Path d="M7 20v-5a4 4 0 0 1 4-4h2a4 4 0 0 0 4-4V4" />
      <Path d="M14 6.5 17 3.5 20 6.5" />
    </>
  ),
  radar: (
    <>
      <Rect x="3" y="7" width="13" height="10" rx="2" />
      <Circle cx="9.5" cy="12" r="2.6" />
      <Path d="M16 10.5l5-2.5v8l-5-2.5" />
    </>
  ),
  travaux: (
    <>
      <Path d="M10 4h4l4.5 15h-13z" />
      <Path d="M8 11h8M6.8 15h10.4" />
      <Path d="M3.5 19.5h17" />
    </>
  ),
  accident: (
    <>
      <Path d="M4 15.5l1.6-4.6A2 2 0 0 1 7.5 9.5h9a2 2 0 0 1 1.9 1.4l1.6 4.6" />
      <Rect x="3" y="15" width="18" height="4.5" rx="1.5" />
      <Path d="M12 2.5v3M7 4l1.5 2.2M17 4l-1.5 2.2" />
    </>
  ),
  ecole: (
    <>
      <Circle cx="8" cy="6" r="2" />
      <Circle cx="16" cy="7" r="1.8" />
      <Path d="M8 8.5v6m0 0-2 5m2-5 2 5M5 11.5h6" />
      <Path d="M16 9.5v5m0 0-1.6 4.5m1.6-4.5 1.6 4.5M13.5 12h5" />
    </>
  ),
} as const satisfies Record<string, ReactNode>;

export type NomIcone = keyof typeof ICONES;

interface IconeProps {
  nom: NomIcone;
  couleur: string;
  /** Côté, en pixels de la maquette. */
  taille?: number;
  /** Épaisseur du trait affiché, constante quelle que soit la taille. */
  trait?: number;
  /** Place dans la boîte parente ; sans elle, l'icône suit la mise en page. */
  x?: number;
  y?: number;
}

export function Icone({ nom, couleur, taille = 24, trait = 2, x, y }: IconeProps) {
  const { e } = usePlan();
  return (
    <Svg
      width={taille * e}
      height={taille * e}
      viewBox="0 0 24 24"
      style={
        x === undefined ? undefined : { position: 'absolute', left: x * e, top: (y ?? 0) * e }
      }
    >
      <G
        fill="none"
        stroke={couleur}
        strokeWidth={(trait * 24) / taille}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONES[nom]}
      </G>
    </Svg>
  );
}

export const ICONES_POINTS: Record<CategoriePoint, NomIcone> = {
  PEAGE: 'peage',
  CONTROLE: 'controle',
  RADAR: 'radar',
  VIRAGE_DANGEREUX: 'virage',
  TRAVAUX: 'travaux',
  ACCIDENT: 'accident',
  ECOLE: 'ecole',
};

export function iconeManoeuvre({ type, modificateur }: Etape): NomIcone {
  if (type === 'ARRIVEE') return 'arrivee';
  if (type === 'ROND_POINT') return 'rondPoint';
  if (type === 'DEMI_TOUR') return 'demiTour';
  switch (modificateur) {
    case 'DROITE':
      return 'droite';
    case 'GAUCHE':
      return 'gauche';
    case 'LEGEREMENT_DROITE':
      return 'legerDroite';
    case 'LEGEREMENT_GAUCHE':
      return 'legerGauche';
    case 'FORTEMENT_DROITE':
      return 'francDroite';
    case 'FORTEMENT_GAUCHE':
      return 'francGauche';
    default:
      return 'toutDroit';
  }
}
