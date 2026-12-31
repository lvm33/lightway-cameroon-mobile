/** Paramètres du guidage et de la position (cahier de conception, tableau 11 et algorithmes A1, A3, A6). */

/** Hors parcours : écart supérieur à max(40 m, 2 × précision) sur 3 positions, au-dessus de 10 km/h. */
export const ECART_HORS_PARCOURS_M = 40;
export const FACTEUR_PRECISION_HORS_PARCOURS = 2;
export const POSITIONS_HORS_PARCOURS = 3;
export const VITESSE_MIN_HORS_PARCOURS_KMH = 10;
/** Délai avant un nouvel essai quand le recalcul a échoué (réseau absent, moteur indisponible). */
export const DELAI_NOUVEL_ESSAI_RECALCUL_MS = 10_000;
/** Durée d'affichage du bandeau « Nouvel itinéraire » et de l'ancien tracé après la réponse. */
export const DUREE_BANDEAU_RECALCUL_MS = 3_000;

/** Paliers d'annonce d'une manœuvre ; 1 000 m seulement sur route rapide. */
export const PALIERS_ANNONCE_M = [1000, 500, 200, 50] as const;
export const VITESSE_ROUTE_RAPIDE_KMH = 70;
/** Au-dessous de ce palier, l'instruction est dite seule : « Tournez à droite. » */
export const PALIER_IMMEDIAT_M = 50;
/** À cette distance, l'instruction est dite seule, sans attendre le dernier palier. */
export const DISTANCE_INSTRUCTION_SEULE_M = 75;
/** Un palier qui suit de moins de 100 m l'annonce précédente est sauté. */
export const ECART_MIN_ANNONCES_M = 100;

export const DISTANCE_ARRIVEE_M = 30;

/** Filtre de position (A1). */
export const AGE_MAX_POSITION_MS = 5_000;
export const VITESSE_IMPOSSIBLE_MS = 70;
/** Cap fiable à partir de 5 km/h ; sinon dernier cap fiable de moins de 30 s. */
export const VITESSE_CAP_FIABLE_KMH = 5;
export const AGE_MAX_CAP_MS = 30_000;

/** Sans position depuis ce délai, le signal GPS est déclaré perdu. */
export const DELAI_PERTE_SIGNAL_MS = 5_000;

/** Recalage sur la route la plus probable en conduite libre. */
export const ECART_MAX_RECALAGE_M = 30;
export const ECART_CAP_ROUTE_DEG = 45;

/** Sélection du prochain point (A3). */
export const CONE_DEVANT_DEG = 90;
/** RG-COND-05 : un point du sens opposé est ignoré. */
export const ECART_CAP_POINT_DEG = 60;
export const ECART_POINT_ITINERAIRE_M = 30;
/** RG-COND-06 : un point dépassé de plus de 50 m est retiré. */
export const POINT_DEPASSE_M = 50;
/** En conduite libre, le prochain point est cherché dans ce rayon. */
export const RAYON_PROCHAIN_POINT_M = 30_000;
