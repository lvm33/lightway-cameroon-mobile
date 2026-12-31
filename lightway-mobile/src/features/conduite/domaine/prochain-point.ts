import {
  CONE_DEVANT_DEG,
  ECART_CAP_POINT_DEG,
  ECART_POINT_ITINERAIRE_M,
  POINT_DEPASSE_M,
  RAYON_PROCHAIN_POINT_M,
} from './constantes';
import { azimut, distanceM, ecartCap } from './geo';
import type { Trace } from './guidage/trace';
import type { PointRoutier, Position, ProchainPoint } from './types';

/** Points situés sur l'itinéraire et valables dans son sens, triés par abscisse (A3). */
export function pointsSurItineraire(
  points: PointRoutier[],
  trace: Trace,
): { point: PointRoutier; abscisseM: number }[] {
  return points
    .filter((point) => point.actif)
    .map((point) => ({ point, projection: trace.projeter(point) }))
    .filter(
      ({ point, projection }) =>
        projection.ecartM <= ECART_POINT_ITINERAIRE_M &&
        (point.cap === null || ecartCap(projection.cap, point.cap) < ECART_CAP_POINT_DEG),
    )
    .map(({ point, projection }) => ({ point, abscisseM: projection.abscisseM }))
    .sort((a, b) => a.abscisseM - b.abscisseM);
}

/** Points à venir sur l'itinéraire ; le premier reste affiché à 0 m jusqu'à 50 m après son passage. */
export function aVenirSurItineraire(
  tries: { point: PointRoutier; abscisseM: number }[],
  abscisseM: number,
): ProchainPoint[] {
  return tries
    .filter((p) => p.abscisseM > abscisseM - POINT_DEPASSE_M)
    .map((p) => ({ point: p.point, distanceM: Math.max(0, p.abscisseM - abscisseM) }));
}

/** Points devant le véhicule en conduite libre, du plus proche au plus lointain. */
export function pointsDevant(
  points: PointRoutier[],
  p: Position,
  cap: number | null,
  rayonM = RAYON_PROCHAIN_POINT_M,
): ProchainPoint[] {
  return points
    .filter((point) => point.actif)
    .map((point) => ({ point, distanceM: distanceM(p, point) }))
    .filter(({ point, distanceM: d }) => {
      if (d > rayonM) return false;
      if (cap === null) return true;
      if (d > POINT_DEPASSE_M && ecartCap(cap, azimut(p, point)) >= CONE_DEVANT_DEG) return false;
      return point.cap === null || ecartCap(cap, point.cap) < ECART_CAP_POINT_DEG;
    })
    .sort((a, b) => a.distanceM - b.distanceM);
}
