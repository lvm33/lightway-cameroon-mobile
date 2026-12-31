import { azimut, distanceM, interpoler } from '../domaine/geo';
import type { Position, PositionVehicule } from '../domaine/types';
import type { EtatLocalisation, Horloge, SourcePosition } from '../ports';
import type { PointGpx } from './gpx';

/** Incident injecté entre deux instants du trajet, en secondes depuis le départ de la simulation. */
export type Incident =
  | { type: 'SIGNAL_PERDU'; deS: number; aS: number }
  | { type: 'PRECISION_DEGRADEE'; deS: number; aS: number; precisionM: number };

export interface OptionsSimulateur {
  /** 1 : temps réel ; 5 ou 20 : accéléré. */
  acceleration?: number;
  /** Instant de départ dans le trajet, en secondes. */
  departS?: number;
  incidents?: Incident[];
}

const PRECISION_NORMALE_M = 5;
/** Le véhicule avance au plus toutes les 100 ms à l'écran, et d'au moins une seconde simulée. */
const PERIODE_MIN_MS = 100;

/**
 * Rejoue un trajet GPX comme le ferait le GPS : une position par seconde simulée, avec vitesse, cap,
 * précision et horodatage. Il sert aussi d'horloge, pour que l'âge d'une position reste juste en accéléré.
 */
export class SimulateurGps implements SourcePosition, Horloge {
  private readonly debutMs = Date.now();
  private readonly acceleration: number;
  private readonly departS: number;
  private readonly incidents: Incident[];
  private minuterie: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly trajet: PointGpx[],
    { acceleration = 1, departS = 0, incidents = [] }: OptionsSimulateur = {},
  ) {
    this.acceleration = acceleration;
    this.departS = departS;
    this.incidents = incidents;
  }

  maintenant(): number {
    return this.debutMs + (Date.now() - this.debutMs) * this.acceleration;
  }

  async demarrer(
    surPosition: (p: PositionVehicule) => void,
    surEtat: (etat: EtatLocalisation) => void,
  ): Promise<void> {
    this.arreter();
    surEtat('ACTIVE');
    const emettre = () => {
      const p = this.positionA((this.maintenant() - this.debutMs) / 1000);
      if (p) surPosition(p);
    };
    emettre();
    this.minuterie = setInterval(emettre, Math.max(PERIODE_MIN_MS, 1000 / this.acceleration));
  }

  arreter(): void {
    if (this.minuterie) clearInterval(this.minuterie);
    this.minuterie = null;
  }

  /** Relevé après ecouleS secondes simulées ; null pendant une perte de signal. */
  positionA(ecouleS: number): PositionVehicule | null {
    const actifs = this.incidents.filter((i) => ecouleS >= i.deS && ecouleS < i.aS);
    if (actifs.some((i) => i.type === 'SIGNAL_PERDU')) return null;

    const { trajet } = this;
    const t = trajet[0].tempsMs + (this.departS + ecouleS) * 1000;
    const fin = trajet.length - 1;
    const horodatage = this.debutMs + ecouleS * 1000;
    if (t >= trajet[fin].tempsMs) {
      const { lat, lon } = trajet[fin];
      return { lat, lon, vitesseMs: 0, cap: null, precisionM: PRECISION_NORMALE_M, horodatage };
    }
    let i = trajet.findIndex((p) => p.tempsMs > t);
    if (i < 1) i = 1;
    const [a, b] = [trajet[i - 1], trajet[i]];
    let position: Position = interpoler(a, b, (t - a.tempsMs) / (b.tempsMs - a.tempsMs));
    let precisionM = PRECISION_NORMALE_M;
    for (const incident of actifs) {
      if (incident.type !== 'PRECISION_DEGRADEE') continue;
      precisionM = incident.precisionM;
      position = decaler(position, precisionM * 0.6 * Math.sin(ecouleS * 0.9), azimut(a, b) + 90);
    }
    return {
      ...position,
      vitesseMs: distanceM(a, b) / ((b.tempsMs - a.tempsMs) / 1000),
      cap: azimut(a, b),
      precisionM,
      horodatage,
    };
  }
}

/** Écarte une position de d mètres dans une direction : bruit reproductible, donc testable. */
function decaler(p: Position, d: number, cap: number): Position {
  const rad = (cap * Math.PI) / 180;
  const degreM = 111_195;
  return {
    lat: p.lat + (d * Math.cos(rad)) / degreM,
    lon: p.lon + (d * Math.sin(rad)) / (degreM * Math.cos((p.lat * Math.PI) / 180)),
  };
}
