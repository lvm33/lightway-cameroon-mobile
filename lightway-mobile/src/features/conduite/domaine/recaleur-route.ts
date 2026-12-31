import { ECART_CAP_ROUTE_DEG, ECART_MAX_RECALAGE_M } from './constantes';
import { azimut, ecartCap, projeterSurSegment } from './geo';
import type { Position } from './types';

/** Route visible autour du véhicule, lue dans les tuiles de la carte. */
export interface RouteProche {
  points: Position[];
  /** « N3 », ou le nom de la rue. */
  nom?: string;
  sensUnique?: boolean;
}

/** Ce que la carte affichée montre autour du véhicule. */
export interface Environs {
  routes: RouteProche[];
  /** Localité la plus proche parmi celles qui sont affichées. */
  lieu?: string;
}

export interface PositionRecalee {
  position: Position;
  cap: number;
  nomRoute?: string;
}

/**
 * Route la plus probable en conduite libre : la plus proche parmi celles qui suivent le cap du véhicule.
 * L'écart de cap est converti en mètres, pour préférer une route un peu plus loin mais bien orientée
 * à une rue transversale. Aucune position ne quitte le téléphone.
 */
export function recalerSurRoutes(
  p: Position,
  cap: number | null,
  precisionM: number,
  routes: RouteProche[],
): PositionRecalee | null {
  const ecartMax = Math.max(ECART_MAX_RECALAGE_M, precisionM);
  let meilleur: (PositionRecalee & { cout: number }) | null = null;
  for (const route of routes) {
    for (let i = 1; i < route.points.length; i++) {
      const projection = projeterSurSegment(p, route.points[i - 1], route.points[i]);
      if (projection.ecartM > ecartMax) continue;
      let capRoute = azimut(route.points[i - 1], route.points[i]);
      let ecart = 0;
      if (cap !== null) {
        ecart = ecartCap(cap, capRoute);
        if (!route.sensUnique && ecart > 90) {
          capRoute = (capRoute + 180) % 360;
          ecart = 180 - ecart;
        }
        if (ecart > ECART_CAP_ROUTE_DEG) continue;
      }
      // Les tuiles donnent chaque route deux fois, avec et sans nom : à égalité, celle qui a un nom.
      const cout = projection.ecartM + ecart / 3 + (route.nom ? 0 : 2);
      if (!meilleur || cout < meilleur.cout) {
        meilleur = { position: projection.position, cap: capRoute, nomRoute: route.nom, cout };
      }
    }
  }
  return meilleur && { position: meilleur.position, cap: meilleur.cap, nomRoute: meilleur.nomRoute };
}
