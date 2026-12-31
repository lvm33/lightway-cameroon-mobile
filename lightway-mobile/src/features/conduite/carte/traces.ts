import type { LineLayerSpecification } from '@maplibre/maplibre-gl-style-spec';

import type { Position } from '../domaine/types';
import { ORANGE, type ThemeConduite } from './theme';

/** Tracés affichés, du dessous au dessus. */
export interface Traces {
  /** Itinéraire abandonné, visible pendant le recalcul. */
  ancien: Position[] | null;
  /** Trajet suivi depuis la sortie de l'itinéraire. */
  parcouru: Position[] | null;
  itineraire: Position[] | null;
}

export interface CoucheTrace {
  id: string;
  trace: keyof Traces;
  paint: NonNullable<LineLayerSpecification['paint']>;
}

export const FORME_TRACE = { 'line-cap': 'round', 'line-join': 'round' } as const;

/** Traits des maquettes 09, 14 et 22 : un liseré plus large sous chaque itinéraire. */
export function couchesTraces(theme: ThemeConduite, e: number): CoucheTrace[] {
  const trait = (id: string, trace: keyof Traces, couleur: string, px: number): CoucheTrace => ({
    id,
    trace,
    paint: { 'line-color': couleur, 'line-width': px * e },
  });
  return [
    trait('ancien-lisere', 'ancien', '#2A2A2A', 12),
    trait('ancien', 'ancien', '#5F5F5F', 7),
    trait('parcouru', 'parcouru', '#4A4A4A', 8),
    trait('itineraire-lisere', 'itineraire', theme === 'nuit' ? '#6B3400' : '#C45F00', 13),
    trait('itineraire', 'itineraire', ORANGE, 8),
  ];
}

/** GeoJSON d'un tracé ; vide s'il n'y en a pas, pour garder la source en place. */
export function geojsonTrace(points: Position[] | null): GeoJSON.FeatureCollection {
  const affichable = points && points.length >= 2;
  return {
    type: 'FeatureCollection',
    features: affichable
      ? [
          {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: points.map((p) => [p.lon, p.lat]) },
          },
        ]
      : [],
  };
}
