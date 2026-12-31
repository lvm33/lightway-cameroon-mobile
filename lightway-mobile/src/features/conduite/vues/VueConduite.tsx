import { useKeepAwake } from 'expo-keep-awake';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Carte } from '../carte/Carte';
import type { ThemeConduite } from '../carte/theme';
import type { CarteRef } from '../carte/types';
import { FournisseurPlan, usePlan } from '../composants/plan';
import { ReperePoint, RepereVehicule } from '../composants/reperes';
import type { Position } from '../domaine/types';
import type { DependancesConduite } from '../vue-modeles/moteur-conduite';
import { useConduite } from '../vue-modeles/use-conduite';
import { InterfaceConduite } from './InterfaceConduite';

/** En navigation, la carte revient seule sur le véhicule : le conducteur n'a rien à toucher. */
const DELAI_RECENTRAGE_MS = 10_000;
const DUREE_MESSAGE_MS = 2_500;

/** Place du véhicule dans les maquettes 02, 09 et 23. */
const PLACE_VEHICULE = {
  libre: { x: 186, y: 470 },
  navigation: { x: 177, y: 500 },
  paysage: { x: 412, y: 300 },
};

/** Plus la vitesse est élevée, plus la carte montre loin. */
const zoomPour = (vitesseKmh: number | null) =>
  vitesseKmh === null ? 16 : vitesseKmh >= 90 ? 14.5 : vitesseKmh >= 60 ? 15.2 : 16;

interface VueConduiteProps {
  theme: ThemeConduite;
  destination: Position | null;
  simuler?: () => Omit<DependancesConduite, 'annonceur'>;
  onAccueil: () => void;
}

/** Conduite libre et navigation guidée (US-COND-05, 06, 17 à 20 et 22). */
export function VueConduite({ theme, ...props }: VueConduiteProps) {
  return (
    <FournisseurPlan theme={theme}>
      <EcranConduite {...props} />
    </FournisseurPlan>
  );
}

function EcranConduite({ destination, simuler, onAccueil }: Omit<VueConduiteProps, 'theme'>) {
  useKeepAwake();
  const { theme, paysage, e, largeur, hauteur, cadre } = usePlan();
  const { etat, moteur } = useConduite(destination, simuler);
  const carte = useRef<CarteRef>(null);
  const [suivi, setSuivi] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [carteEnEchec, setCarteEnEchec] = useState(false);
  /** Dernier zoom connu : il ne change pas quand le signal est perdu. */
  const [zoom, setZoom] = useState(16);
  if (etat.vitesseKmh !== null && zoomPour(etat.vitesseKmh) !== zoom)
    setZoom(zoomPour(etat.vitesseKmh));

  const enNavigation = etat.session === 'NAVIGATION';
  useOrientation(enNavigation);

  useEffect(() => {
    moteur.definirLecteurEnvirons(
      async (p) => (await carte.current?.lireEnvirons(p)) ?? { routes: [] },
    );
    return () => moteur.definirLecteurEnvirons(null);
  }, [moteur]);

  useEffect(() => {
    if (suivi || !enNavigation) return;
    const minuterie = setTimeout(() => setSuivi(true), DELAI_RECENTRAGE_MS);
    return () => clearTimeout(minuterie);
  }, [suivi, enNavigation]);

  useEffect(() => {
    if (!message) return;
    const minuterie = setTimeout(() => setMessage(null), DUREE_MESSAGE_MS);
    return () => clearTimeout(minuterie);
  }, [message]);

  const place = paysage
    ? PLACE_VEHICULE.paysage
    : enNavigation
      ? PLACE_VEHICULE.navigation
      : PLACE_VEHICULE.libre;
  const pointVehicule = {
    x: (place.x / cadre.l) * largeur,
    y: (place.y / cadre.h) * hauteur,
  };
  const enRecalcul = etat.recalcul !== 'AUCUN';
  const traces = {
    ancien: etat.ancienItineraire?.points ?? null,
    parcouru: enRecalcul ? etat.parcouru : null,
    // Jusqu'à la réponse, l'ancien tracé reste seul à l'écran.
    itineraire:
      etat.itineraire && etat.itineraire !== etat.ancienItineraire ? etat.itineraire.points : null,
  };

  return (
    <View style={styles.ecran}>
      <StatusBar style={theme === 'nuit' ? 'light' : 'dark'} />
      <Carte
        // Changer de style sur place remettrait les tracés dans le désordre : la carte est recréée.
        key={theme}
        ref={carte}
        theme={theme}
        echelle={e}
        largeur={largeur}
        hauteur={hauteur}
        vehicule={etat.vehicule}
        suivi={suivi}
        pointVehicule={pointVehicule}
        zoom={zoom}
        traces={traces}
        points={etat.points}
        dessinerPoint={(point) => (
          <FournisseurPlan theme={theme}>
            <ReperePoint point={point} />
          </FournisseurPlan>
        )}
        dessinerVehicule={(capCarte) => (
          <FournisseurPlan theme={theme}>
            <RepereVehicule cap={(etat.vehicule?.cap ?? 0) - capCarte} perdu={etat.signalPerdu} />
          </FournisseurPlan>
        )}
        onDeplacee={() => setSuivi(false)}
        onEchec={() => setCarteEnEchec(true)}
      />
      {etat.vehicule && suivi ? (
        <View
          style={[styles.vehicule, { left: pointVehicule.x - 45 * e, top: pointVehicule.y - 45 * e }]}
        >
          {/* La carte est orientée selon le cap : la flèche pointe vers le haut. */}
          <RepereVehicule cap={0} perdu={etat.signalPerdu} />
        </View>
      ) : null}
      <InterfaceConduite
        etat={etat}
        suivi={suivi}
        message={message}
        carteEnEchec={carteEnEchec}
        onBasculerVoix={moteur.basculerVoix}
        onRecentrer={() => setSuivi(true)}
        onBientot={() => setMessage('Bientôt disponible')}
        onQuitter={moteur.quitterNavigation}
        onAccueil={onAccueil}
        onReessayer={() => void moteur.demarrer()}
        onFermerEchec={() => setCarteEnEchec(false)}
      />
    </View>
  );
}

/** L'application reste en portrait, sauf pendant la navigation (téléphone sur support). */
function useOrientation(libre: boolean) {
  useEffect(() => {
    if (!libre) return;
    ScreenOrientation.unlockAsync().catch(() => {});
    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
    };
  }, [libre]);
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: '#0E0F11', overflow: 'hidden' },
  vehicule: { position: 'absolute', pointerEvents: 'none' },
});
