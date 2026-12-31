import type { DepotPoints } from '../ports';

/**
 * Aucun point tant que la copie locale du référentiel n'existe pas (US-COND-02 et 03) : elle
 * prendra cette place. Aucun danger fictif n'est jamais montré à un conducteur.
 */
export const depotPointsVide: DepotPoints = { charger: async () => [] };
