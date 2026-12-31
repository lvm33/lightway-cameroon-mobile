import {
  DELAI_NOUVEL_ESSAI_RECALCUL_MS,
  DELAI_PERTE_SIGNAL_MS,
  DUREE_BANDEAU_RECALCUL_MS,
} from '../domaine/constantes';
import { enKmh, FiltrePosition } from '../domaine/filtre-position';
import { FileAnnonces, PRIORITE } from '../domaine/guidage/file-annonces';
import { type EtatGuidage, GuideNavigation } from '../domaine/guidage/guide-navigation';
import {
  pointsDevant,
  pointsSurItineraire,
  aVenirSurItineraire,
} from '../domaine/prochain-point';
import { type Environs, recalerSurRoutes, type RouteProche } from '../domaine/recaleur-route';
import type {
  Itineraire,
  PointRoutier,
  Position,
  PositionVehicule,
  ProchainPoint,
} from '../domaine/types';
import type {
  Annonceur,
  ApiItineraires,
  DepotPoints,
  EtatLocalisation,
  Horloge,
  SourcePosition,
} from '../ports';

export interface DependancesConduite {
  source: SourcePosition;
  itineraires: ApiItineraires;
  annonceur: Annonceur;
  points: DepotPoints;
  horloge: Horloge;
}

/** Lit la carte affichée autour d'une position. */
export type LecteurEnvirons = (p: Position) => Promise<Environs>;

export type EtapeSession =
  | 'LIBRE'
  /** « Démarrer » a été touché : attente de la première position, puis de l'itinéraire. */
  | 'PREPARATION'
  | 'NAVIGATION'
  | 'ARRIVEE';

export interface EtatConduite {
  session: EtapeSession;
  localisation: 'EN_ATTENTE' | EtatLocalisation;
  /** Position affichée : recalée sur la route quand c'est possible. */
  vehicule: { position: Position; cap: number } | null;
  vitesseKmh: number | null;
  nomRoute: string | null;
  /** Dernière localité vue près du véhicule. */
  lieu: string | null;
  signalPerdu: boolean;
  /** Âge de la dernière position, en millisecondes. */
  agePositionMs: number;
  guidage: EtatGuidage | null;
  itineraire: Itineraire | null;
  /** Ancien itinéraire, visible jusqu'à la fin du recalcul. */
  ancienItineraire: Itineraire | null;
  /** Trajet suivi depuis la sortie de l'itinéraire. */
  parcouru: Position[];
  recalcul: 'AUCUN' | 'EN_COURS' | 'TERMINE' | 'ECHEC';
  /** L'itinéraire demandé au départ n'a pas pu être calculé. */
  echecDepart: boolean;
  heureArriveeMs: number | null;
  /** Points à venir, du plus proche au plus lointain : le premier est le « prochain point ». */
  aVenir: ProchainPoint[];
  points: PointRoutier[];
  voixActive: boolean;
}

const ETAT_INITIAL: EtatConduite = {
  session: 'LIBRE',
  localisation: 'EN_ATTENTE',
  vehicule: null,
  vitesseKmh: null,
  nomRoute: null,
  lieu: null,
  signalPerdu: false,
  agePositionMs: 0,
  guidage: null,
  itineraire: null,
  ancienItineraire: null,
  parcouru: [],
  recalcul: 'AUCUN',
  echecDepart: false,
  heureArriveeMs: null,
  aVenir: [],
  points: [],
  voixActive: true,
};

/** Recul conservé pour tracer le trajet suivi avant la détection de la sortie d'itinéraire. */
const LONGUEUR_TRAINEE = 60;

/**
 * Session de conduite : relie le GPS, le guidage, la voix, le recalcul et la surveillance du signal,
 * et publie un état immuable. Indépendant de React, donc testable avec le simulateur.
 */
export class MoteurConduite {
  private etat = ETAT_INITIAL;
  private readonly abonnes = new Set<() => void>();
  private readonly voix: FileAnnonces;
  private filtre = new FiltrePosition();
  private guide: GuideNavigation | null = null;
  private pointsItineraire: { point: PointRoutier; abscisseM: number }[] = [];
  private destination: Position | null = null;
  private derniere: PositionVehicule | null = null;
  private trainee: Position[] = [];
  private lecteurEnvirons: LecteurEnvirons | null = null;
  private routes: RouteProche[] = [];
  private lectureEnCours = false;
  private battement: ReturnType<typeof setInterval> | null = null;
  /** Identifie le calcul attendu : une réponse arrivée après l'arrêt est ignorée. */
  private calcul = 0;
  private calculEnCours = false;
  private prochainEssaiMs = 0;
  private finBandeauMs = 0;
  private numeroAnnonce = 0;

  constructor(private readonly deps: DependancesConduite) {
    this.voix = new FileAnnonces(deps.annonceur);
  }

  readonly lireEtat = (): EtatConduite => this.etat;

  readonly abonner = (abonne: () => void): (() => void) => {
    this.abonnes.add(abonne);
    return () => this.abonnes.delete(abonne);
  };

  /** Active le GPS. Rappelé après un refus de la localisation, pour réessayer. */
  readonly demarrer = async (): Promise<void> => {
    this.battement ??= setInterval(this.battre, 1000);
    void this.deps.points
      .charger()
      .then((points) => {
        this.publier({ points });
        if (this.guide) this.pointsItineraire = pointsSurItineraire(points, this.guide.trace);
      })
      .catch(() => {});
    try {
      await this.deps.source.demarrer(this.recevoir, (localisation) =>
        this.publier({ localisation }),
      );
    } catch {
      this.publier({ localisation: 'DESACTIVEE' });
    }
  };

  readonly arreter = (): void => {
    if (this.battement) clearInterval(this.battement);
    this.battement = null;
    this.deps.source.arreter();
    this.voix.vider();
    this.calcul++;
    this.calculEnCours = false;
  };

  /** « Démarrer » : ouvre une session de navigation vers la destination (US-COND-17). */
  readonly naviguerVers = (destination: Position): void => {
    this.destination = destination;
    this.publier({ session: 'PREPARATION', echecDepart: false });
    if (this.derniere) void this.calculerDepart(this.derniere);
  };

  /** Quitte la navigation et revient en conduite libre. */
  readonly quitterNavigation = (): void => {
    this.calcul++;
    this.calculEnCours = false;
    this.destination = null;
    this.guide = null;
    this.voix.vider();
    this.publier({
      session: 'LIBRE',
      guidage: null,
      itineraire: null,
      ancienItineraire: null,
      parcouru: [],
      recalcul: 'AUCUN',
      echecDepart: false,
      heureArriveeMs: null,
      aVenir: this.pointsEnConduiteLibre(),
    });
  };

  readonly basculerVoix = (): void => {
    const voixActive = !this.etat.voixActive;
    this.voix.couper(!voixActive);
    this.publier({ voixActive });
  };

  readonly definirLecteurEnvirons = (lecteur: LecteurEnvirons | null): void => {
    this.lecteurEnvirons = lecteur;
  };

  private publier(changements: Partial<EtatConduite>): void {
    this.etat = { ...this.etat, ...changements };
    this.abonnes.forEach((abonne) => abonne());
  }

  private readonly recevoir = (brute: PositionVehicule): void => {
    const maintenant = this.deps.horloge.maintenant();
    const p = this.filtre.filtrer(brute, maintenant);
    if (!p) return;
    this.derniere = p;
    this.trainee = [...this.trainee.slice(1 - LONGUEUR_TRAINEE), { lat: p.lat, lon: p.lon }];
    // Une position reçue suffit à reprendre le guidage après une perte du signal (US-COND-22).
    const commun = {
      signalPerdu: false,
      agePositionMs: 0,
      vitesseKmh: p.vitesseMs === null ? null : Math.round(enKmh(p.vitesseMs)),
    };
    if (this.guide && this.etat.session === 'NAVIGATION') this.guider(this.guide, p, commun);
    else this.conduireLibrement(p, commun);
    if (this.etat.session === 'PREPARATION') void this.calculerDepart(p);
  };

  private guider(
    guide: GuideNavigation,
    p: PositionVehicule,
    commun: Partial<EtatConduite>,
  ): void {
    const guidage = guide.mettreAJour(p);
    const maintenant = this.deps.horloge.maintenant();
    const { surParcours, projection } = guidage;
    const vehicule = surParcours
      ? { position: projection.position, cap: projection.cap }
      : { position: { lat: p.lat, lon: p.lon }, cap: this.capAffiche(p) };

    if (guidage.arrive) {
      this.calcul++;
      this.guide = null;
      this.destination = null;
      this.voix.vider();
      this.dire('Vous êtes arrivé à destination.');
      this.publier({
        ...commun,
        vehicule,
        session: 'ARRIVEE',
        guidage: null,
        itineraire: null,
        ancienItineraire: null,
        parcouru: [],
        recalcul: 'AUCUN',
        aVenir: [],
        heureArriveeMs: maintenant,
      });
      return;
    }

    if (guidage.annonce) {
      const numero = ++this.numeroAnnonce;
      this.voix.ajouter({
        texte: guidage.annonce,
        priorite: PRIORITE.MANOEUVRE,
        // Une annonce plus récente la remplace ; après la manœuvre, elle n'a plus de sens.
        estValable: () =>
          numero === this.numeroAnnonce && guide === this.guide && guide.estAVenir(guidage.etape),
      });
    }

    const { recalcul } = this.etat;
    const revenu = surParcours && (recalcul === 'EN_COURS' || recalcul === 'ECHEC');
    if (revenu) {
      // Le conducteur a repris l'itinéraire : le recalcul n'a plus d'objet.
      this.calcul++;
      this.calculEnCours = false;
    }
    this.publier({
      ...commun,
      vehicule,
      guidage,
      nomRoute: null,
      heureArriveeMs: maintenant + guidage.dureeRestanteS * 1000,
      aVenir: aVenirSurItineraire(this.pointsItineraire, projection.abscisseM),
      ...(revenu ? { recalcul: 'AUCUN' as const, ancienItineraire: null, parcouru: [] } : {}),
      ...(!revenu && recalcul !== 'AUCUN'
        ? { parcouru: [...this.etat.parcouru, vehicule.position] }
        : {}),
    });
    if (guidage.recalculRequis && !this.calculEnCours && maintenant >= this.prochainEssaiMs)
      void this.recalculer(p);
  }

  private conduireLibrement(p: PositionVehicule, commun: Partial<EtatConduite>): void {
    const cap = this.filtre.capCourant(this.deps.horloge.maintenant());
    const recalee = recalerSurRoutes(p, cap, p.precisionM, this.routes);
    this.publier({
      ...commun,
      // Sans route proche (parking, piste absente de la carte), la position brute est affichée.
      vehicule: {
        position: recalee?.position ?? { lat: p.lat, lon: p.lon },
        // À l'arrêt et sans cap connu, la route recalée ne dit pas dans quel sens va le véhicule.
        cap: recalee && cap !== null ? recalee.cap : this.capAffiche(p),
      },
      nomRoute: recalee?.nomRoute ?? null,
      aVenir: this.etat.session === 'ARRIVEE' ? [] : this.pointsEnConduiteLibre(),
    });
    void this.lireEnvirons(p);
  }

  private capAffiche(p: PositionVehicule): number {
    return this.filtre.capCourant(this.deps.horloge.maintenant()) ?? this.etat.vehicule?.cap ?? p.cap ?? 0;
  }

  private pointsEnConduiteLibre(): ProchainPoint[] {
    if (!this.derniere) return [];
    const cap = this.filtre.capCourant(this.deps.horloge.maintenant());
    return pointsDevant(this.etat.points, this.derniere, cap);
  }

  private async lireEnvirons(p: Position): Promise<void> {
    if (!this.lecteurEnvirons || this.lectureEnCours) return;
    this.lectureEnCours = true;
    try {
      const { routes, lieu } = await this.lecteurEnvirons(p);
      this.routes = routes;
      if (lieu && lieu !== this.etat.lieu) this.publier({ lieu });
    } catch {
      // Carte pas encore prête : les routes déjà lues restent utilisées.
    } finally {
      this.lectureEnCours = false;
    }
  }

  private async calculerDepart(p: PositionVehicule): Promise<void> {
    const maintenant = this.deps.horloge.maintenant();
    if (!this.destination || this.calculEnCours || maintenant < this.prochainEssaiMs) return;
    const itineraire = await this.calculerItineraire(p, this.destination);
    if (itineraire === 'PERIME') return;
    if (!itineraire) {
      this.publier({ echecDepart: true });
      return;
    }
    this.suivre(itineraire);
    this.publier({ session: 'NAVIGATION', echecDepart: false });
    if (this.derniere && this.guide) this.guider(this.guide, this.derniere, {});
  }

  /** Recalcul automatique depuis la position et le cap du véhicule (US-COND-19). */
  private async recalculer(p: PositionVehicule): Promise<void> {
    if (!this.destination) return;
    const { recalcul, itineraire: ancien } = this.etat;
    this.publier({
      recalcul: 'EN_COURS',
      ...(recalcul === 'ECHEC' || recalcul === 'EN_COURS'
        ? {}
        : { ancienItineraire: ancien, parcouru: this.trainee }),
    });
    const itineraire = await this.calculerItineraire(p, this.destination);
    if (itineraire === 'PERIME') return;
    if (!itineraire) {
      this.publier({ recalcul: 'ECHEC' });
      return;
    }
    this.suivre(itineraire);
    this.finBandeauMs = this.deps.horloge.maintenant() + DUREE_BANDEAU_RECALCUL_MS;
    this.publier({ recalcul: 'TERMINE' });
    this.dire('Nouvel itinéraire.');
    if (this.derniere && this.guide) this.guider(this.guide, this.derniere, {});
  }

  private async calculerItineraire(
    p: PositionVehicule,
    destination: Position,
  ): Promise<Itineraire | null | 'PERIME'> {
    const numero = ++this.calcul;
    this.calculEnCours = true;
    const cap = this.filtre.capCourant(this.deps.horloge.maintenant()) ?? undefined;
    let itineraire: Itineraire | null = null;
    try {
      itineraire = await this.deps.itineraires.calculer({
        origine: { lat: p.lat, lon: p.lon },
        destination,
        cap,
      });
    } catch {
      this.prochainEssaiMs = this.deps.horloge.maintenant() + DELAI_NOUVEL_ESSAI_RECALCUL_MS;
    }
    if (numero !== this.calcul) return 'PERIME';
    this.calculEnCours = false;
    return itineraire;
  }

  private suivre(itineraire: Itineraire): void {
    this.guide = new GuideNavigation(itineraire);
    this.pointsItineraire = pointsSurItineraire(this.etat.points, this.guide.trace);
    this.prochainEssaiMs = 0;
    this.publier({ itineraire });
  }

  private dire(texte: string): void {
    this.voix.ajouter({ texte, priorite: PRIORITE.MANOEUVRE });
  }

  /** Une fois par seconde : âge de la dernière position et fin du bandeau de recalcul. */
  private readonly battre = (): void => {
    const maintenant = this.deps.horloge.maintenant();
    if (this.etat.recalcul === 'TERMINE' && maintenant >= this.finBandeauMs)
      this.publier({ recalcul: 'AUCUN', ancienItineraire: null, parcouru: [] });
    if (!this.derniere) return;
    const agePositionMs = maintenant - this.derniere.horodatage;
    if (agePositionMs > DELAI_PERTE_SIGNAL_MS)
      this.publier({ signalPerdu: true, agePositionMs, vitesseKmh: null });
  };
}
