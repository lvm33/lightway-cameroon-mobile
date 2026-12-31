import { View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { BLANC, FAMILLES, NOIR, ORANGE } from '../carte/theme';
import { CATEGORIES } from '../domaine/categories';
import type { PointRoutier } from '../domaine/types';
import { Icone, ICONES_POINTS } from './Icone';
import { usePlan } from './plan';

/** Côté du dessin : le halo de 36 px et le cercle d'incertitude de 44 px y tiennent. */
const COTE = 90;

/** Véhicule orienté selon son cap ; gris et entouré d'une zone d'incertitude sans signal GPS. */
export function RepereVehicule({ cap, perdu }: { cap: number; perdu: boolean }) {
  const { e } = usePlan();
  return (
    <Svg width={COTE * e} height={COTE * e} viewBox="-45 -45 90 90">
      <Defs>
        <RadialGradient id="halo-vehicule" cx="0" cy="0" r="36" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={ORANGE} stopOpacity="0.4" />
          <Stop offset="1" stopColor={ORANGE} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      {perdu ? (
        <Circle r="44" fill="#8A8A8A" fillOpacity="0.15" stroke={BLANC} strokeWidth="1" />
      ) : (
        <Circle r="36" fill="url(#halo-vehicule)" />
      )}
      <Circle r="18" fill={perdu ? '#8A8A8A' : ORANGE} stroke={BLANC} strokeWidth="3" />
      <Path d="M0 -9 L7 7 L0 3.5 L-7 7 Z" fill={NOIR} transform={`rotate(${cap})`} />
    </Svg>
  );
}

/** Point de prévention sur la carte : la famille se lit à la couleur et à l'icône. */
export function ReperePoint({ point }: { point: PointRoutier }) {
  const { e } = usePlan();
  const { fond, icone } = FAMILLES[CATEGORIES[point.categorie].famille];
  const cote = 34.5 * e;
  return (
    <View
      style={{
        width: cote,
        height: cote,
        borderRadius: cote / 2,
        borderWidth: 2.5 * e,
        borderColor: NOIR,
        backgroundColor: fond,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icone nom={ICONES_POINTS[point.categorie]} couleur={icone} taille={18} trait={2} />
    </View>
  );
}
