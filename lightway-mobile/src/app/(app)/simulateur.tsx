import { Redirect, useRouter } from 'expo-router';

/** Simulateur GPS (US-COND-01), absent de l'application publiée. */
export default function EcranSimulateur() {
  const router = useRouter();
  // Le require doit rester dans ce bloc : Metro n'écarte le simulateur que sous un « if (__DEV__) ».
  if (__DEV__) {
    const { VueSimulateur } =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('@/features/conduite/vues/VueSimulateur') as typeof import('@/features/conduite/vues/VueSimulateur');
    return (
      <VueSimulateur
        onDemarrer={(scenario, vitesse) =>
          router.push({ pathname: '/(app)/conduite', params: { scenario, vitesse } })
        }
        onGpsReel={() =>
          router.push({ pathname: '/(app)/conduite', params: { lat: 4.0511, lon: 9.7043 } })
        }
      />
    );
  }
  return <Redirect href="/(app)" />;
}
