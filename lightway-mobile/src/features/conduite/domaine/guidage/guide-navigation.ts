import {
  DISTANCE_ARRIVEE_M,
  DISTANCE_INSTRUCTION_SEULE_M,
  ECART_HORS_PARCOURS_M,
  ECART_MIN_ANNONCES_M,
  FACTEUR_PRECISION_HORS_PARCOURS,
  PALIER_IMMEDIAT_M,
  PALIERS_ANNONCE_M,
  POSITIONS_HORS_PARCOURS,
  VITESSE_MIN_HORS_PARCOURS_KMH,
  VITESSE_ROUTE_RAPIDE_KMH,
} from '../constantes';
import { enKmh } from '../filtre-position';
import { direDistance } from '../formatage';
import type { Etape, Itineraire, PositionVehicule } from '../types';
import { type Projection, Trace } from './trace';

/** Fenêtre de recherche autour de la dernière abscisse connue. */
const FENETRE_ARRIERE_M = 100;
const FENETRE_AVANT_M = 2_000;

export interface EtatGuidage {
  projection: Projection;
  /** Prochaine manœuvre, et celle qui la suit. */
  etape: Etape;
  etapeSuivante: Etape | null;
  distanceManoeuvreM: number;
  distanceRestanteM: number;
  dureeRestanteS: number;
  /** Part de l'itinéraire déjà parcourue, de 0 à 1. */
  progression: number;
  limiteKmh: number | null;
  /** Le véhicule est sur le tracé : sa position peut être recalée. */
  surParcours: boolean;
  /** Trois positions consécutives hors du tracé : il faut recalculer (BF-COND-09). */
  recalculRequis: boolean;
  arrive: boolean;
  /** Phrase à dire maintenant, s'il y en a une. */
  annonce: string | null;
}

/**
 * Suit un itinéraire position après position (A6). Pur et synchrone : le recalcul, la voix et
 * l'affichage sont à la charge du vue-modèle.
 */
export class GuideNavigation {
  readonly trace: Trace;
  private readonly abscisses: number[];
  private abscisseM = 0;
  private demarre = false;
  private horsParcours = 0;
  /** Plus petit palier déjà annoncé, par manœuvre. */
  private readonly paliers = new Map<number, number>();

  constructor(readonly itineraire: Itineraire) {
    if (itineraire.etapes.length === 0) throw new Error('Itinéraire sans étape');
    this.trace = new Trace(itineraire.points);
    // Les longueurs d'étape viennent du serveur : ramenées à celle du tracé décodé.
    const total = itineraire.etapes.reduce((somme, e) => somme + e.distanceM, 0);
    const facteur = total > 0 ? this.trace.longueurM / total : 1;
    let cumul = 0;
    this.abscisses = itineraire.etapes.map((e) => {
      const abscisse = cumul;
      cumul += e.distanceM * facteur;
      return abscisse;
    });
  }

  mettreAJour(p: PositionVehicule): EtatGuidage {
    const v = p.vitesseMs === null ? 0 : enKmh(p.vitesseMs);
    const projection = this.projeter(p);
    const seuil = Math.max(ECART_HORS_PARCOURS_M, FACTEUR_PRECISION_HORS_PARCOURS * p.precisionM);
    const surParcours = projection.ecartM <= seuil;
    if (!surParcours && v > VITESSE_MIN_HORS_PARCOURS_KMH) this.horsParcours++;
    else this.horsParcours = 0;
    if (surParcours) {
      this.abscisseM = projection.abscisseM;
      this.demarre = true;
    }

    const { etapes, dureeS, limites } = this.itineraire;
    const derniere = etapes.length - 1;
    // La première étape est le départ : elle n'est jamais une manœuvre à venir.
    let i = this.abscisses.findIndex((a, k) => k > 0 && a > this.abscisseM);
    if (i < 0) i = derniere;
    const distanceManoeuvreM = Math.max(0, this.abscisses[i] - this.abscisseM);
    const distanceRestanteM = Math.max(0, this.trace.longueurM - this.abscisseM);
    const progression = Math.min(1, this.abscisseM / this.trace.longueurM);
    const arrive = surParcours && distanceRestanteM < DISTANCE_ARRIVEE_M;
    return {
      projection,
      etape: etapes[i],
      etapeSuivante: etapes[i + 1] ?? null,
      distanceManoeuvreM,
      distanceRestanteM,
      dureeRestanteS: dureeS * (1 - progression),
      progression,
      limiteKmh:
        limites.find((l) => this.abscisseM >= l.debutM && this.abscisseM < l.finM)?.vitesseKmh ??
        null,
      surParcours,
      recalculRequis: this.horsParcours >= POSITIONS_HORS_PARCOURS,
      arrive,
      annonce: surParcours && !arrive ? this.annoncer(i, distanceManoeuvreM, v) : null,
    };
  }

  /** Distance restante jusqu'à une manœuvre : une annonce en attente est abandonnée si elle est passée. */
  estAVenir(etape: Etape): boolean {
    return this.abscisses[this.itineraire.etapes.indexOf(etape)] > this.abscisseM;
  }

  private projeter(p: PositionVehicule): Projection {
    if (!this.demarre) return this.trace.projeter(p);
    const proche = this.trace.projeter(
      p,
      Math.max(0, this.abscisseM - FENETRE_ARRIERE_M),
      this.abscisseM + FENETRE_AVANT_M,
    );
    if (proche.ecartM <= ECART_HORS_PARCOURS_M) return proche;
    // Retour du signal après un tunnel, ou raccourci : le véhicule peut être bien plus loin devant.
    const partout = this.trace.projeter(p, this.abscisseM);
    return partout.ecartM <= ECART_HORS_PARCOURS_M ? partout : proche;
  }

  /** Annonce le palier qui vient d'être franchi ; les paliers sautés ne sont pas rattrapés. */
  private annoncer(i: number, d: number, v: number): string | null {
    const paliers = PALIERS_ANNONCE_M.filter((p) => p < 1000 || v >= VITESSE_ROUTE_RAPIDE_KMH);
    const franchis = paliers.filter((p) => d <= p);
    let palier: number | undefined = franchis[franchis.length - 1];
    // Trop près pour dire une distance : l'instruction seule, une fois.
    if (d <= DISTANCE_INSTRUCTION_SEULE_M) palier = PALIER_IMMEDIAT_M;
    if (palier === undefined || palier >= (this.paliers.get(i) ?? Infinity)) return null;
    // Palier suivant tout proche (« dans 250 mètres » puis « dans 200 mètres ») : il est sauté.
    const suivant = paliers.find((p) => p < palier && p > PALIER_IMMEDIAT_M);
    const tropProche = suivant !== undefined && d - suivant < ECART_MIN_ANNONCES_M;
    this.paliers.set(i, tropProche ? suivant : palier);
    const etape = this.itineraire.etapes[i];
    if (palier <= PALIER_IMMEDIAT_M) return `${etape.instruction}.`;
    return `Dans ${direDistance(d)}, ${minuscule(etape.instruction)}.`;
  }
}

const minuscule = (texte: string) => texte.charAt(0).toLowerCase() + texte.slice(1);
