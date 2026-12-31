import {
  AGE_MAX_CAP_MS,
  AGE_MAX_POSITION_MS,
  VITESSE_CAP_FIABLE_KMH,
  VITESSE_IMPOSSIBLE_MS,
} from './constantes';
import { distanceM } from './geo';
import type { PositionVehicule } from './types';

export const enKmh = (vitesseMs: number) => vitesseMs * 3.6;

/** Écarte les positions aberrantes et mémorise le dernier cap fiable (A1). */
export class FiltrePosition {
  private derniere: PositionVehicule | null = null;
  private capFiable: { cap: number; horodatage: number } | null = null;

  /** Position retenue, ou null si elle est périmée, antérieure ou physiquement impossible. */
  filtrer(p: PositionVehicule, maintenant: number): PositionVehicule | null {
    if (maintenant - p.horodatage > AGE_MAX_POSITION_MS) return null;
    if (this.derniere) {
      const dt = (p.horodatage - this.derniere.horodatage) / 1000;
      if (dt <= 0) return null;
      const tolerance = p.precisionM + this.derniere.precisionM;
      if (distanceM(this.derniere, p) - tolerance > VITESSE_IMPOSSIBLE_MS * dt) return null;
    }
    this.derniere = p;
    if (p.cap !== null && p.vitesseMs !== null && enKmh(p.vitesseMs) >= VITESSE_CAP_FIABLE_KMH) {
      this.capFiable = { cap: p.cap, horodatage: p.horodatage };
    }
    return p;
  }

  /** Cap courant : au pas ou à l'arrêt, celui du GPS est du bruit et le dernier cap fiable est gardé. */
  capCourant(maintenant: number): number | null {
    if (!this.capFiable || maintenant - this.capFiable.horodatage > AGE_MAX_CAP_MS) return null;
    return this.capFiable.cap;
  }
}
