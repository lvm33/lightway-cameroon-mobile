import { itineraireDepuisApi } from '../adaptateurs/api-itineraires';
import { distanceM } from '../domaine/geo';
import { Trace } from '../domaine/guidage/trace';
import type { CategoriePoint, Itineraire, PointRoutier, Position } from '../domaine/types';
import type { DependancesConduite } from '../vue-modeles/moteur-conduite';
import { ApiItinerairesSimulee } from './api-itineraires-simulee';
import trajetDetour from './donnees/yaounde-douala-detour.json';
import gpxDetour from './donnees/yaounde-douala-detour.gpx';
import trajetDirect from './donnees/yaounde-douala.json';
import gpxDirect from './donnees/yaounde-douala.gpx';
import { lireGpx, type PointGpx } from './gpx';
import { type Incident, SimulateurGps } from './simulateur-gps';

export const IDS_SCENARIOS = [
  'libre',
  'navigation',
  'hors-parcours',
  'gps-perdu',
  'precision',
  'arrivee',
] as const;
export type IdScenario = (typeof IDS_SCENARIOS)[number];

interface Scenario {
  titre: string;
  /** Avec guidage jusqu'à Douala, ou conduite libre. */
  guidage: boolean;
  detour?: boolean;
  /** Départ dans le trajet, en mètres. */
  departM: number;
  incidents?: Incident[];
}

export const SCENARIOS: Record<IdScenario, Scenario> = {
  libre: { titre: 'Conduite libre sur la N3', guidage: false, departM: 90_000 },
  navigation: { titre: 'Navigation Yaoundé – Douala', guidage: true, departM: 0 },
  'hors-parcours': {
    titre: "Sortie de l'itinéraire",
    guidage: true,
    detour: true,
    departM: 0,
  },
  'gps-perdu': {
    titre: 'Perte du signal GPS',
    guidage: true,
    departM: 86_000,
    incidents: [{ type: 'SIGNAL_PERDU', deS: 15, aS: 45 }],
  },
  precision: {
    titre: 'Précision dégradée',
    guidage: true,
    departM: 86_000,
    incidents: [{ type: 'PRECISION_DEGRADEE', deS: 10, aS: 60, precisionM: 40 }],
  },
  arrivee: { titre: 'Arrivée à Douala', guidage: true, departM: 239_700 },
};

/** Points fictifs, placés sur le trajet simulé : [catégorie, distance depuis Yaoundé, sens unique]. */
const POINTS: [CategoriePoint, number, boolean][] = [
  ['CONTROLE', 2_600, true],
  ['ECOLE', 5_200, false],
  ['PEAGE', 20_000, false],
  ['RADAR', 60_000, true],
  ['VIRAGE_DANGEREUX', 88_200, false],
  ['CONTROLE', 92_500, true],
  ['PEAGE', 95_000, false],
  ['TRAVAUX', 110_000, true],
  ['ACCIDENT', 160_000, true],
  ['PEAGE', 215_000, false],
];

const direct: Itineraire = itineraireDepuisApi(trajetDirect);
const detour: Itineraire = itineraireDepuisApi(trajetDetour);

export const DESTINATION_SIMULEE: Position = direct.points[direct.points.length - 1];

function pointsSimules(): PointRoutier[] {
  const trace = new Trace(direct.points);
  return POINTS.map(([categorie, abscisseM, sensUnique], i) => {
    const { position, cap } = trace.a(abscisseM);
    return { id: `sim-${i}`, categorie, ...position, cap: sensUnique ? cap : null, actif: true };
  });
}

/** Instant du passage à une distance donnée. */
function instantA(gpx: PointGpx[], abscisseM: number): number {
  if (abscisseM === 0) return 0;
  const { position } = new Trace(direct.points).a(abscisseM);
  const { abscisseM: a } = new Trace(gpx).projeter(position);
  let cumul = 0;
  for (let i = 1; i < gpx.length; i++) {
    const longueur = distanceM(gpx[i - 1], gpx[i]);
    if (cumul + longueur >= a) {
      const t = gpx[i - 1].tempsMs + ((a - cumul) / longueur) * (gpx[i].tempsMs - gpx[i - 1].tempsMs);
      return (t - gpx[0].tempsMs) / 1000;
    }
    cumul += longueur;
  }
  return 0;
}

/** Dépendances du moteur de conduite pour un scénario : aucun réseau, aucun GPS. */
export function dependancesSimulees(
  id: IdScenario,
  acceleration: number,
): Omit<DependancesConduite, 'annonceur'> {
  const scenario = SCENARIOS[id];
  const gpx = lireGpx(scenario.detour ? gpxDetour : gpxDirect);
  const simulateur = new SimulateurGps(gpx, {
    acceleration,
    departS: instantA(gpx, scenario.departM),
    incidents: scenario.incidents,
  });
  return {
    source: simulateur,
    horloge: simulateur,
    points: { charger: async () => pointsSimules() },
    itineraires: new ApiSimuleeAvecPrevu(direct, detour),
  };
}

/** Le premier calcul donne l'itinéraire prévu ; les suivants, la route réellement suivie. */
class ApiSimuleeAvecPrevu extends ApiItinerairesSimulee {
  private premier = true;

  constructor(
    private readonly prevu: Itineraire,
    ...autres: Itineraire[]
  ) {
    super([prevu, ...autres]);
  }

  override async calculer(demande: Parameters<ApiItinerairesSimulee['calculer']>[0]) {
    if (!this.premier) return super.calculer(demande);
    this.premier = false;
    return new ApiItinerairesSimulee([this.prevu], 0).calculer(demande);
  }
}
