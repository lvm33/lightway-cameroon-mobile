import { azimut, distanceM, interpoler, projeterSurSegment } from '../geo';
import type { Position } from '../types';

export interface Projection {
  position: Position;
  ecartM: number;
  /** Distance le long du tracé depuis son début. */
  abscisseM: number;
  /** Cap du tracé à cet endroit. */
  cap: number;
}

/** Tracé avec ses distances cumulées : projection d'une position et recherche par abscisse. */
export class Trace {
  readonly longueurM: number;
  private readonly cumuls: number[];

  constructor(readonly points: Position[]) {
    if (points.length < 2) throw new Error('Un tracé compte au moins deux points');
    this.cumuls = [0];
    for (let i = 1; i < points.length; i++) {
      this.cumuls.push(this.cumuls[i - 1] + distanceM(points[i - 1], points[i]));
    }
    this.longueurM = this.cumuls[points.length - 1];
  }

  /**
   * Point du tracé le plus proche de p. La plage [deM, aM] limite la recherche autour de la dernière
   * abscisse connue : une route parallèle ou un tracé qui se recroise ne fait pas sauter le véhicule.
   */
  projeter(p: Position, deM = 0, aM = this.longueurM): Projection {
    const debut = this.segment(deM);
    const fin = this.segment(aM);
    let meilleur = { ...projeterSurSegment(p, this.points[debut], this.points[debut + 1]), i: debut };
    for (let i = debut + 1; i <= fin; i++) {
      const candidat = projeterSurSegment(p, this.points[i], this.points[i + 1]);
      if (candidat.ecartM < meilleur.ecartM) meilleur = { ...candidat, i };
    }
    const { i, t, position, ecartM } = meilleur;
    return {
      position,
      ecartM,
      abscisseM: this.cumuls[i] + t * (this.cumuls[i + 1] - this.cumuls[i]),
      cap: azimut(this.points[i], this.points[i + 1]),
    };
  }

  /** Position et cap à une distance donnée du début. */
  a(abscisseM: number): { position: Position; cap: number } {
    const i = this.segment(abscisseM);
    const longueur = this.cumuls[i + 1] - this.cumuls[i];
    const t = longueur === 0 ? 0 : Math.min(1, Math.max(0, (abscisseM - this.cumuls[i]) / longueur));
    return {
      position: interpoler(this.points[i], this.points[i + 1], t),
      cap: azimut(this.points[i], this.points[i + 1]),
    };
  }

  /** Points du tracé à partir d'une distance donnée. */
  apres(abscisseM: number): Position[] {
    return [this.a(abscisseM).position, ...this.points.slice(this.segment(abscisseM) + 1)];
  }

  /** Indice du segment qui contient l'abscisse (recherche dichotomique). */
  private segment(abscisseM: number): number {
    let bas = 0;
    let haut = this.points.length - 2;
    while (bas < haut) {
      const milieu = (bas + haut + 1) >> 1;
      if (this.cumuls[milieu] <= abscisseM) bas = milieu;
      else haut = milieu - 1;
    }
    return bas;
  }
}
