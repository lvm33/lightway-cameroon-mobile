import { distanceM } from '../domaine/geo';
import type { Environs, RouteProche } from '../domaine/recaleur-route';
import type { Position } from '../domaine/types';

/** Demi-côté de la zone lue autour du véhicule, en pixels de la maquette. */
export const RAYON_LECTURE_PX = 90;

type Objet = Pick<GeoJSON.Feature, 'geometry' | 'properties'>;

/** Traduit les objets affichés par la carte en routes et en localité, dans les termes du domaine. */
export function lireEnvirons(p: Position, routes: Objet[], lieux: Objet[]): Environs {
  return { routes: routes.flatMap(enRoutes), lieu: lieuLePlusProche(p, lieux) };
}

function enRoutes({ geometry, properties }: Objet): RouteProche[] {
  const lignes =
    geometry.type === 'LineString'
      ? [geometry.coordinates]
      : geometry.type === 'MultiLineString'
        ? geometry.coordinates
        : [];
  const nom = nomRoute(properties ?? {});
  const sensUnique = properties?.oneway === 1;
  return lignes.map((ligne) => ({
    points: ligne.map(([lon, lat]) => ({ lat, lon })),
    nom,
    sensUnique,
  }));
}

/** Numéro de la route s'il existe (« N 3 » → « N3 »), sinon son nom. */
function nomRoute(p: Record<string, unknown>): string | undefined {
  const numero = typeof p.ref === 'string' ? p.ref.split(';')[0].replace(/\s+/g, '') : '';
  const nom = p['name:fr'] ?? p.name;
  return numero || (typeof nom === 'string' && nom ? nom : undefined);
}

function lieuLePlusProche(p: Position, lieux: Objet[]): string | undefined {
  let proche: { nom: string; d: number } | undefined;
  for (const { geometry, properties } of lieux) {
    const nom = properties?.['name:fr'] ?? properties?.name;
    if (geometry.type !== 'Point' || typeof nom !== 'string') continue;
    const [lon, lat] = geometry.coordinates;
    const d = distanceM(p, { lat, lon });
    if (!proche || d < proche.d) proche = { nom, d };
  }
  return proche?.nom;
}
