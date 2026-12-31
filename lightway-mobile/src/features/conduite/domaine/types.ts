/** Position WGS 84, en degrés décimaux. */
export interface Position {
  lat: number;
  lon: number;
}

/** Relevé du GPS ou du simulateur. */
export interface PositionVehicule extends Position {
  /** Vitesse en m/s ; null si le capteur ne la connaît pas. */
  vitesseMs: number | null;
  /** Cap en degrés depuis le nord ; null si inconnu. */
  cap: number | null;
  precisionM: number;
  /** Horodatage en millisecondes. */
  horodatage: number;
}

export type TypeManoeuvre =
  | 'DEPART'
  | 'TOURNER'
  | 'CONTINUER'
  | 'ROND_POINT'
  | 'SORTIE'
  | 'INSERTION'
  | 'DEMI_TOUR'
  | 'ARRIVEE';

export type Modificateur =
  | 'GAUCHE'
  | 'LEGEREMENT_GAUCHE'
  | 'FORTEMENT_GAUCHE'
  | 'DROITE'
  | 'LEGEREMENT_DROITE'
  | 'FORTEMENT_DROITE'
  | 'TOUT_DROIT';

export interface Etape {
  type: TypeManoeuvre;
  modificateur?: Modificateur;
  /** Phrase sans la distance : « Tournez à droite ». */
  instruction: string;
  /** Route suivie après la manœuvre : « N3 » ou « Boulevard de l'Unité ». */
  nomRoute?: string;
  /** Distance parcourue après la manœuvre, jusqu'à la suivante. */
  distanceM: number;
  position: Position;
}

export interface LimiteVitesse {
  debutM: number;
  finM: number;
  vitesseKmh: number;
}

export interface Itineraire {
  points: Position[];
  distanceM: number;
  dureeS: number;
  etapes: Etape[];
  limites: LimiteVitesse[];
}

export type FamillePoint = 'accident' | 'travaux' | 'controle' | 'infra' | 'relief' | 'sensible';

export type CategoriePoint =
  | 'PEAGE'
  | 'CONTROLE'
  | 'RADAR'
  | 'VIRAGE_DANGEREUX'
  | 'TRAVAUX'
  | 'ACCIDENT'
  | 'ECOLE';

export interface PointRoutier extends Position {
  id: string;
  categorie: CategoriePoint;
  /** Cap du sens concerné ; null si le point vaut pour les deux sens. */
  cap: number | null;
  actif: boolean;
}

export interface ProchainPoint {
  point: PointRoutier;
  distanceM: number;
}
