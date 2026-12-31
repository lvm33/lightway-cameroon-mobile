import type { ReactElement, Ref } from 'react';

import type { Environs } from '../domaine/recaleur-route';
import type { PointRoutier, Position } from '../domaine/types';
import type { ThemeConduite } from './theme';
import type { Traces } from './traces';

export interface CarteRef {
  /** Routes et localité affichées autour d'une position. */
  lireEnvirons(p: Position): Promise<Environs>;
}

export interface CarteProps {
  ref?: Ref<CarteRef>;
  theme: ThemeConduite;
  /** Pixels de l'écran pour un pixel de la maquette. */
  echelle: number;
  largeur: number;
  hauteur: number;
  vehicule: { position: Position; cap: number } | null;
  /** La carte suit le véhicule, cap vers le haut ; sinon le conducteur la déplace librement. */
  suivi: boolean;
  /** Place du véhicule à l'écran quand la carte le suit. */
  pointVehicule: { x: number; y: number };
  zoom: number;
  traces: Traces;
  points: PointRoutier[];
  dessinerPoint: (point: PointRoutier) => ReactElement;
  /** Dessin du véhicule quand la carte ne le suit pas ; capCarte : orientation de la carte. */
  dessinerVehicule: (capCarte: number) => ReactElement;
  /** Le conducteur a déplacé la carte. */
  onDeplacee: () => void;
  onEchec: () => void;
}

/** Vue de départ sans position : tout le Cameroun, avec ses axes nationaux. */
export const VUE_CAMEROUN = { center: [12.4, 7.4] as [number, number], zoom: 4.9 };

/**
 * Marges de la caméra qui placent le centre géographique au point voulu de l'écran.
 */
export function margesVehicule(
  { x, y }: { x: number; y: number },
  largeur: number,
  hauteur: number,
) {
  return {
    top: Math.max(0, 2 * y - hauteur),
    bottom: Math.max(0, hauteur - 2 * y),
    left: Math.max(0, 2 * x - largeur),
    right: Math.max(0, largeur - 2 * x),
  };
}

/** Durée du déplacement de la caméra : elle arrive quand la position suivante est attendue. */
export const dureeSuivi = (ecouleMs: number) => Math.min(1000, Math.max(100, ecouleMs));
