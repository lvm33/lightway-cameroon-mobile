import { Pressable, Text } from 'react-native';

import { NOIR, ORANGE } from '../carte/theme';
import { Boite, Fond, usePlan } from './plan';
import { useStyleTexte } from './Texte';

/** Message court au-dessus de la carte, avec une action éventuelle de 48 px. */
export function MessageCarte({
  texte,
  action,
}: {
  texte: string;
  action?: { libelle: string; onPress: () => void };
}) {
  const { e, couleurs, paysage } = usePlan();
  const styleTexte = useStyleTexte(14, 500, couleurs.texte);
  const styleAction = useStyleTexte(14, 600, NOIR);
  const h = action ? 132 : 64;
  const place = paysage ? { x: 330, y: 24, l: 260 } : { x: 16, y: 392, l: 328 };
  return (
    <Boite {...place} h={h} ancre={paysage ? 'gauche' : 'large'}>
      <Fond rayon={24} couleur={couleurs.surface} trait={couleurs.bordure} />
      <Text
        accessibilityLiveRegion="polite"
        style={[styleTexte, { margin: 14 * e, textAlign: 'center' }]}
        numberOfLines={2}
      >
        {texte}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          style={{
            position: 'absolute',
            left: 16 * e,
            right: 16 * e,
            bottom: 14 * e,
            height: 48 * e,
            borderRadius: 24 * e,
            backgroundColor: ORANGE,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={styleAction}>{action.libelle}</Text>
        </Pressable>
      ) : null}
    </Boite>
  );
}
