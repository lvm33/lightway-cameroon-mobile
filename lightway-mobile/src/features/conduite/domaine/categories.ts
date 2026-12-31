import type { CategoriePoint, FamillePoint } from './types';

/** Famille (couleur) et libellé de chaque catégorie de point (guide UI, section 4.4). */
export const CATEGORIES: Record<CategoriePoint, { famille: FamillePoint; libelle: string }> = {
  PEAGE: { famille: 'infra', libelle: 'Péage' },
  CONTROLE: { famille: 'controle', libelle: 'Contrôle signalé' },
  RADAR: { famille: 'controle', libelle: 'Radar' },
  VIRAGE_DANGEREUX: { famille: 'relief', libelle: 'Virage dangereux' },
  TRAVAUX: { famille: 'travaux', libelle: 'Travaux' },
  ACCIDENT: { famille: 'accident', libelle: 'Accident signalé' },
  ECOLE: { famille: 'sensible', libelle: 'École' },
};
