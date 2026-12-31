import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { JAUNE_GPS, ORANGE } from '../carte/theme';
import { formaterAge } from '../domaine/formatage';
import { Icone } from './Icone';
import { Boite, Fond, usePlan } from './plan';
import { Texte } from './Texte';

/** Recalcul après une sortie de l'itinéraire (maquette 14). */
export function BandeauRecalcul({ echec, voixActive }: { echec: boolean; voixActive: boolean }) {
  const { couleurs, paysage } = usePlan();
  const l = paysage ? 300 : 328;
  return (
    <Boite x={16} y={paysage ? 24 : 44} l={l} h={96} ancre={paysage ? 'gauche' : 'large'}>
      <Fond rayon={24} couleur={couleurs.surface} trait={couleurs.bordure} />
      <Chargement x={22} y={26} />
      <Texte x={84} y={42} taille={22} poids={700} couleur={couleurs.texte}>
        Nouvel itinéraire
      </Texte>
      <Texte x={84} y={66} taille={14} poids={500} couleur={couleurs.secondaire} largeur={l - 122}>
        {echec ? 'Connexion impossible, nouvel essai…' : 'Recalcul depuis votre position'}
      </Texte>
      <Icone
        nom={voixActive ? 'voix' : 'muet'}
        couleur={couleurs.secondaire}
        taille={20}
        trait={2}
        x={l - 32}
        y={64}
      />
    </Boite>
  );
}

function Chargement({ x, y }: { x: number; y: number }) {
  const { e, couleurs } = usePlan();
  const angle = useSharedValue(0);
  useEffect(() => {
    angle.set(withRepeat(withTiming(360, { duration: 1000, easing: Easing.linear }), -1));
    return () => cancelAnimation(angle);
  }, [angle]);
  const rotation = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: x * e, top: y * e }, rotation]}>
      <Svg width={44 * e} height={44 * e} viewBox="38 70 44 44" fill="none">
        <Circle cx="60" cy="92" r="20" stroke={couleurs.piste} strokeWidth="4" />
        <Path
          d="M60 72 a20 20 0 0 1 20 20"
          stroke={ORANGE}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

/** Perte du signal, avec l'âge de la dernière position (maquette 15). */
export function BandeauGpsPerdu({ ageMs }: { ageMs: number }) {
  const { e, couleurs, paysage } = usePlan();
  const l = paysage ? 300 : 328;
  return (
    <Boite x={16} y={paysage ? 24 : 44} l={l} h={72} ancre={paysage ? 'gauche' : 'large'}>
      <Fond rayon={24} couleur={couleurs.surface} trait={JAUNE_GPS} />
      <View
        style={{ position: 'absolute', left: 14 * e, top: 18 * e, width: 36 * e, height: 36 * e }}
      >
        <Fond rayon={18} couleur="#262626" />
        <Icone nom="gpsPerdu" couleur={JAUNE_GPS} taille={20} trait={2} x={8} y={8} />
      </View>
      <Texte x={60} y={33} taille={14} poids={600} couleur={couleurs.texte}>
        Signal GPS perdu
      </Texte>
      <Texte x={60} y={51} taille={12} poids={500} couleur={couleurs.secondaire}>
        {`Dernière position connue il y a ${formaterAge(ageMs)}`}
      </Texte>
    </Boite>
  );
}
