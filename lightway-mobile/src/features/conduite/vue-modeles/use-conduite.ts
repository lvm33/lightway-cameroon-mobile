import { useEffect, useState, useSyncExternalStore } from 'react';

import { ApiItinerairesHttp } from '../adaptateurs/api-itineraires';
import { depotPointsVide } from '../adaptateurs/depot-points-vide';
import { GpsExpo } from '../adaptateurs/gps-expo';
import { VoixExpo } from '../adaptateurs/voix-expo';
import type { Position } from '../domaine/types';
import { type DependancesConduite, MoteurConduite } from './moteur-conduite';

const reelles = (): Omit<DependancesConduite, 'annonceur'> => ({
  source: new GpsExpo(),
  itineraires: new ApiItinerairesHttp(),
  points: depotPointsVide,
  horloge: { maintenant: () => Date.now() },
});

/**
 * Relie le moteur de conduite à un écran. Avec une destination, la navigation démarre dès la
 * première position ; sans elle, l'écran s'ouvre en conduite libre.
 */
export function useConduite(
  destination: Position | null,
  simuler?: () => Omit<DependancesConduite, 'annonceur'>,
) {
  const [moteur] = useState(
    () => new MoteurConduite({ ...(simuler ?? reelles)(), annonceur: new VoixExpo() }),
  );
  const etat = useSyncExternalStore(moteur.abonner, moteur.lireEtat, moteur.lireEtat);
  const { lat, lon } = destination ?? {};
  useEffect(() => {
    void moteur.demarrer();
    if (lat !== undefined && lon !== undefined) moteur.naviguerVers({ lat, lon });
    return moteur.arreter;
  }, [moteur, lat, lon]);
  return { etat, moteur };
}
