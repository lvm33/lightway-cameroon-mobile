import { View } from 'react-native';

import { FAMILLES } from '../carte/theme';
import { CATEGORIES } from '../domaine/categories';
import { texteDistance } from '../domaine/formatage';
import type { ProchainPoint as Point } from '../domaine/types';
import { Icone, ICONES_POINTS } from './Icone';
import { Boite, Fond, usePlan } from './plan';
import { Texte } from './Texte';

/** Prochain point de prévention et sa distance, toujours visibles en conduite (US-COND-20). */
export function ProchainPoint({
  prochain: { point, distanceM },
  approximatif,
}: {
  prochain: Point;
  approximatif: boolean;
}) {
  const { e, couleurs, paysage } = usePlan();
  const { famille, libelle } = CATEGORIES[point.categorie];
  const { fond, icone } = FAMILLES[famille];
  // Sans signal, la distance est arrondie : elle date de la dernière position.
  const approchee = distanceM >= 1000 ? Math.round(distanceM / 1000) * 1000 : distanceM;
  return (
    <Boite x={16} y={paysage ? 218 : 560} l={196} h={56} bas={!paysage}>
      <Fond rayon={28} couleur={couleurs.surface} trait={couleurs.bordure} />
      <View
        style={{ position: 'absolute', left: 8 * e, top: 8 * e, width: 40 * e, height: 40 * e }}
      >
        <Fond rayon={20} couleur={fond} />
        <Icone
          nom={ICONES_POINTS[point.categorie]}
          couleur={icone}
          taille={22}
          trait={2}
          x={9}
          y={9}
        />
      </View>
      <Texte x={58} y={25} taille={14} poids={600} couleur={couleurs.texte} largeur={126}>
        {libelle}
      </Texte>
      <Texte x={58} y={43} taille={13} poids={500} couleur={couleurs.secondaire} largeur={126}>
        {approximatif ? `environ ${texteDistance(approchee)}` : `dans ${texteDistance(distanceM)}`}
      </Texte>
    </Boite>
  );
}
