import * as Location from 'expo-location';

import type { PositionVehicule } from '../domaine/types';
import type { EtatLocalisation, SourcePosition } from '../ports';

/** Position inconnue de précision : traitée comme médiocre plutôt que parfaite. */
const PRECISION_INCONNUE_M = 50;

/** GPS du téléphone, une position par seconde, écran allumé. Aucune position n'est enregistrée. */
export class GpsExpo implements SourcePosition {
  private abonnement: Location.LocationSubscription | null = null;
  /** Un arrêt demandé pendant la demande d'autorisation doit l'emporter. */
  private demande = 0;

  async demarrer(
    surPosition: (p: PositionVehicule) => void,
    surEtat: (etat: EtatLocalisation) => void,
  ): Promise<void> {
    this.arreter();
    const demande = ++this.demande;
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (demande !== this.demande) return;
    if (!granted) return surEtat('REFUSEE');
    if (!(await Location.hasServicesEnabledAsync())) return surEtat('DESACTIVEE');
    const abonnement = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 1000,
        distanceInterval: 0,
      },
      ({ coords, timestamp }) =>
        surPosition({
          lat: coords.latitude,
          lon: coords.longitude,
          vitesseMs: positifOuNull(coords.speed),
          cap: positifOuNull(coords.heading),
          precisionM: coords.accuracy ?? PRECISION_INCONNUE_M,
          horodatage: timestamp,
        }),
    );
    if (demande !== this.demande) return abonnement.remove();
    this.abonnement = abonnement;
    surEtat('ACTIVE');
  }

  arreter(): void {
    this.demande++;
    this.abonnement?.remove();
    this.abonnement = null;
  }
}

/** iOS renvoie -1 pour une vitesse ou un cap inconnus. */
const positifOuNull = (n: number | null) => (n === null || !(n >= 0) ? null : n);
