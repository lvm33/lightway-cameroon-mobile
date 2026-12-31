import { useLocalSearchParams, useRouter } from 'expo-router';

import type { DependancesConduite } from '@/features/conduite/vue-modeles/moteur-conduite';
import { useThemeConduite } from '@/features/conduite/vue-modeles/use-theme-conduite';
import { VueConduite } from '@/features/conduite/vues/VueConduite';

interface Parametres extends Record<string, string | undefined> {
  /** Destination de la navigation ; sans elle, l'écran s'ouvre en conduite libre. */
  lat?: string;
  lon?: string;
  /** Développement seulement : scénario du simulateur et vitesse de lecture. */
  scenario?: string;
  vitesse?: string;
}

/** Conduite libre, ou navigation : /conduite?lat=4.05&lon=9.70 */
export default function EcranConduite() {
  const router = useRouter();
  const { lat, lon, scenario, vitesse } = useLocalSearchParams<Parametres>();
  const { theme } = useThemeConduite();
  const [destination, simuler] = lireParametres(lat, lon, scenario, vitesse);
  return (
    <VueConduite
      // Un autre trajet ouvre une nouvelle session.
      key={[lat, lon, scenario, vitesse].join('|')}
      theme={theme}
      destination={destination}
      simuler={simuler}
      onAccueil={() => router.replace('/(app)')}
    />
  );
}

function lireParametres(lat?: string, lon?: string, scenario?: string, vitesse?: string) {
  if (__DEV__ && scenario) {
    // Chargé seulement en développement : ni trajet ni points fictifs dans l'application publiée.
    const simulation =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('@/features/conduite/simulation/scenarios') as typeof import('@/features/conduite/simulation/scenarios');
    const id = simulation.IDS_SCENARIOS.find((i) => i === scenario) ?? 'navigation';
    const simuler = (): Omit<DependancesConduite, 'annonceur'> =>
      simulation.dependancesSimulees(id, Number(vitesse) || 1);
    return [simulation.SCENARIOS[id].guidage ? simulation.DESTINATION_SIMULEE : null, simuler] as const;
  }
  const position = { lat: Number(lat), lon: Number(lon) };
  const valide = Boolean(lat && lon) && Number.isFinite(position.lat) && Number.isFinite(position.lon);
  return [valide ? position : null, undefined] as const;
}
