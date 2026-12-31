import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { NOIR } from '../carte/theme';
import { Icone } from './Icone';
import { Boite, Fond, usePlan } from './plan';
import { Texte } from './Texte';

/** Voile sous la barre d'état, la nuit seulement. */
export function VoileHaut() {
  const { e, theme, marges } = usePlan();
  if (theme === 'jour') return null;
  return (
    <View style={[styles.voile, { height: 96 * e + marges.haut }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="voile-haut" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={NOIR} stopOpacity="0.8" />
            <Stop offset="1" stopColor={NOIR} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#voile-haut)" />
      </Svg>
    </View>
  );
}

/** Barre « Où allez-vous ? » (maquette 02). La recherche elle-même est une autre story. */
export function BarreRecherche({ onPress }: { onPress: () => void }) {
  const { couleurs } = usePlan();
  return (
    <Boite x={16} y={44} l={328} h={56} ancre="large">
      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Rechercher une destination"
        onPress={onPress}
        style={StyleSheet.absoluteFill}
      >
        <Fond rayon={28} couleur={couleurs.surface} trait={couleurs.bordure} />
        <Icone nom="recherche" couleur={couleurs.secondaire} x={20} y={16} />
        <Texte x={56} y={34} taille={16} poids={400} couleur={couleurs.secondaire}>
          Où allez-vous ?
        </Texte>
      </Pressable>
      <Micro />
    </Boite>
  );
}

function Micro() {
  const { e, couleurs } = usePlan();
  return (
    <View style={[styles.passant, { position: 'absolute', right: 20 * e, top: 16 * e }]}>
      <Icone nom="micro" couleur={couleurs.texte} />
    </View>
  );
}

/** Pilule « Conduite libre ». */
export function PiluleConduiteLibre() {
  const { couleurs, theme, e } = usePlan();
  return (
    // Plus large que les 186 px de la maquette, où le texte dépasse le bord droit de la pilule.
    <Boite x={16} y={112} l={LARGEUR_PILULE} h={36}>
      <Fond
        rayon={18}
        couleur={theme === 'nuit' ? NOIR : couleurs.surface}
        trait={couleurs.bordure}
      />
      <View
        style={{ position: 'absolute', left: 13 * e, top: 13 * e, width: 10 * e, height: 10 * e }}
      >
        <Fond rayon={5} couleur="#2FB36B" />
      </View>
      <Texte x={32} y={23} taille={12} poids={600} couleur={couleurs.texte}>
        Conduite libre · alertes actives
      </Texte>
    </Boite>
  );
}

const LARGEUR_PILULE = 230;

const styles = StyleSheet.create({
  voile: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
  passant: { pointerEvents: 'none' },
});
