export type PlaceCategory = 'fuel' | 'hotel' | 'hospital' | 'emergency' | 'toll' | 'rest_area';

export type Place = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  category?: PlaceCategory;
  distanceMeters?: number;
};

export type RouteStep = {
  instruction: string;
  roadName: string;
  distanceMeters: number;
  durationSeconds: number;
};

export type PlannedRoute = {
  id: string;
  distanceMeters: number;
  durationSeconds: number;
  steps: RouteStep[];
};

export type RoutePlan = { alternatives: PlannedRoute[] };

const CONDUITE_API_BASE_URL = (
  process.env.EXPO_PUBLIC_CONDUITE_API_URL ?? process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3002'
).replace(/\/$/, '');

async function getJson<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${CONDUITE_API_BASE_URL}${path}`, { headers: { Accept: 'application/json' } });
  } catch {
    throw new Error('Le service de recherche et d’itinéraire est injoignable. Vérifiez votre connexion.');
  }
  if (!response.ok) {
    if (response.status === 503) throw new Error('Le service est temporairement indisponible. Réessayez dans un instant.');
    if (response.status === 502) throw new Error('Aucun résultat ou itinéraire n’a été trouvé. Essayez un lieu plus précis.');
    throw new Error('La demande n’a pas abouti. Réessayez.');
  }
  return (await response.json()) as T;
}

export function searchPlaces(query: string, near?: Pick<Place, 'latitude' | 'longitude'>): Promise<Place[]> {
  const cleanQuery = query.trim();
  if (cleanQuery.length < 3) throw new Error('Saisissez au moins 3 caractères pour rechercher un lieu.');
  const params = new URLSearchParams({ q: cleanQuery });
  if (near) {
    params.set('lat', String(near.latitude));
    params.set('lon', String(near.longitude));
  }
  return getJson<Place[]>(`/api/v1/lieux/recherche?${params.toString()}`);
}

export function searchNearby(category: PlaceCategory, center: Pick<Place, 'latitude' | 'longitude'>): Promise<Place[]> {
  const params = new URLSearchParams({ categorie: category, lat: String(center.latitude), lon: String(center.longitude) });
  return getJson<Place[]>(`/api/v1/lieux/proches?${params.toString()}`);
}

export function calculateRoute(origin: Place, destination: Place): Promise<RoutePlan> {
  const params = new URLSearchParams({
    departLat: String(origin.latitude),
    departLon: String(origin.longitude),
    arriveeLat: String(destination.latitude),
    arriveeLon: String(destination.longitude),
  });
  return getJson<RoutePlan>(`/api/v1/itineraires?${params.toString()}`);
}