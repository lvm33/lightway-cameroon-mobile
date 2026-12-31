import { Trace } from '../domaine/guidage/trace';
import type { Itineraire } from '../domaine/types';
import type { ApiItineraires, DemandeItineraire } from '../ports';

/** Remplace le serveur : rend la partie restante du trajet enregistré le plus proche du véhicule. */
export class ApiItinerairesSimulee implements ApiItineraires {
  constructor(
    private readonly trajets: Itineraire[],
    private readonly delaiMs = 2500,
  ) {}

  async calculer({ origine }: DemandeItineraire): Promise<Itineraire> {
    await new Promise((resolve) => setTimeout(resolve, this.delaiMs));
    const candidats = this.trajets.map((itineraire) => {
      const { ecartM, abscisseM } = new Trace(itineraire.points).projeter(origine);
      return { itineraire, ecartM, abscisseM };
    });
    const proche = candidats.reduce((a, b) => (b.ecartM < a.ecartM ? b : a));
    return couperItineraire(proche.itineraire, proche.abscisseM);
  }
}

/** Partie d'un itinéraire qui commence à une distance donnée de son début. */
export function couperItineraire(itineraire: Itineraire, abscisseM: number): Itineraire {
  const trace = new Trace(itineraire.points);
  const reste = 1 - abscisseM / trace.longueurM;
  let cumul = 0;
  const etapes = itineraire.etapes.flatMap((etape) => {
    const debut = cumul;
    cumul += etape.distanceM;
    if (debut >= abscisseM) return [etape];
    if (cumul <= abscisseM) return [];
    return [
      {
        ...etape,
        type: 'DEPART' as const,
        modificateur: undefined,
        instruction: "Suivez l'itinéraire",
        distanceM: cumul - abscisseM,
      },
    ];
  });
  return {
    points: trace.apres(abscisseM),
    distanceM: itineraire.distanceM * reste,
    dureeS: itineraire.dureeS * reste,
    etapes,
    limites: itineraire.limites
      .map((l) => ({ ...l, debutM: l.debutM - abscisseM, finM: l.finM - abscisseM }))
      .filter((l) => l.finM > 0),
  };
}
