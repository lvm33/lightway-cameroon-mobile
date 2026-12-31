import createClient from 'openapi-fetch';

import { API_BASE_URL } from '@/api/client';
import type { components, paths } from '@/api/conduite.schema';

import { decoderPolyline6 } from '../domaine/guidage/polyline6';
import type { Etape, Itineraire } from '../domaine/types';
import type { ApiItineraires, DemandeItineraire } from '../ports';

/** Au-delà, le réseau mobile est considéré comme absent : l'ancien itinéraire reste affiché. */
const DELAI_MAX_MS = 10_000;

type ItineraireApi = Pick<
  components['schemas']['Itineraire'],
  'polyline6' | 'distanceM' | 'dureeS' | 'limites'
> & { etapes: unknown[] };

export function itineraireDepuisApi(brut: ItineraireApi): Itineraire {
  return {
    points: decoderPolyline6(brut.polyline6),
    distanceM: brut.distanceM,
    dureeS: brut.dureeS,
    etapes: brut.etapes as Etape[],
    limites: brut.limites,
  };
}

/** POST /api/v1/conduite/itineraires : route publique, sans jeton (mode invité). */
export class ApiItinerairesHttp implements ApiItineraires {
  private readonly client = createClient<paths>({ baseUrl: API_BASE_URL });

  async calculer({ origine, destination, cap }: DemandeItineraire): Promise<Itineraire> {
    const annulation = new AbortController();
    const minuterie = setTimeout(() => annulation.abort(), DELAI_MAX_MS);
    try {
      const { data } = await this.client.POST('/api/v1/conduite/itineraires', {
        body: {
          origine: { lat: origine.lat, lon: origine.lon },
          destination: { lat: destination.lat, lon: destination.lon },
          ...(cap === undefined ? {} : { cap: Math.round(cap) % 360 }),
          alternatives: false,
        },
        signal: annulation.signal,
      });
      if (!data?.itineraires.length) throw new Error('Itinéraire indisponible');
      return itineraireDepuisApi(data.itineraires[0]);
    } finally {
      clearTimeout(minuterie);
    }
  }
}
