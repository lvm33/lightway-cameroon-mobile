import type { Itineraire, PointRoutier, Position, PositionVehicule } from '../domaine/types';

export type EtatLocalisation = 'ACTIVE' | 'REFUSEE' | 'DESACTIVEE';

/** Flux de positions : GPS du téléphone ou simulateur. */
export interface SourcePosition {
  demarrer(
    surPosition: (p: PositionVehicule) => void,
    surEtat: (etat: EtatLocalisation) => void,
  ): Promise<void>;
  arreter(): void;
}

/** Synthèse vocale : la promesse est tenue quand la phrase est terminée. */
export interface Annonceur {
  annoncer(texte: string): Promise<void>;
  arreter(): void;
}

/** Copie locale des points routiers : lue à chaque position, sans réseau. */
export interface DepotPoints {
  charger(): Promise<PointRoutier[]>;
}

export interface DemandeItineraire {
  origine: Position;
  destination: Position;
  /** Cap du véhicule lors d'un recalcul : évite un demi-tour impossible. */
  cap?: number;
}

export interface ApiItineraires {
  calculer(demande: DemandeItineraire): Promise<Itineraire>;
}

export interface Horloge {
  maintenant(): number;
}
