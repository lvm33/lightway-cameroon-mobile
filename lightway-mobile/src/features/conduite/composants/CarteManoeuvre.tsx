import { Text, View } from 'react-native';

import { NOIR, ORANGE } from '../carte/theme';
import { formaterDistance, texteDistance } from '../domaine/formatage';
import type { EtatGuidage } from '../domaine/guidage/guide-navigation';
import type { Etape } from '../domaine/types';
import { Icone, iconeManoeuvre, type NomIcone } from './Icone';
import { Boite, Fond, usePlan } from './plan';
import { Texte, useStyleTexte } from './Texte';

/** À partir de cette longueur, la suite est « tout droit » plutôt que la manœuvre suivante. */
const LONGUE_LIGNE_M = 1500;

const consigne = ({ instruction, nomRoute }: Etape) =>
  nomRoute ? `${instruction} · ${nomRoute}` : instruction;

function suite({ etape, etapeSuivante }: EtatGuidage): { icone: NomIcone; texte: string } | null {
  if (!etapeSuivante) return null;
  if (etape.distanceM >= LONGUE_LIGNE_M)
    return { icone: 'toutDroit', texte: `Puis tout droit sur ${texteDistance(etape.distanceM)}` };
  const { instruction } = etapeSuivante;
  return {
    icone: iconeManoeuvre(etapeSuivante),
    texte:
      etapeSuivante.type === 'ARRIVEE'
        ? 'Puis arrivée à destination'
        : `Puis ${instruction.charAt(0).toLowerCase()}${instruction.slice(1)}`,
  };
}

/** Prochaine manœuvre, lisible d'un coup d'œil (maquettes 09 et 22). */
export function CarteManoeuvre({ guidage }: { guidage: EtatGuidage }) {
  const { e, couleurs } = usePlan();
  const puis = suite(guidage);
  const { valeur, unite } = formaterDistance(guidage.distanceManoeuvreM);
  const styleValeur = useStyleTexte(56, 700, couleurs.texte);
  const styleUnite = useStyleTexte(20, 600, couleurs.texte);
  return (
    <Boite x={16} y={44} l={328} h={puis ? 136 : 120} ancre="large">
      <Fond
        rayon={24}
        couleur={couleurs.carteManoeuvre}
        trait={couleurs.bordureManoeuvre}
      />
      <Fleche x={12} y={16} cote={72} rayon={20} icone={52} etape={guidage.etape} />
      <View
        style={{
          position: 'absolute',
          left: 100 * e,
          top: 10 * e,
          flexDirection: 'row',
          alignItems: 'baseline',
        }}
      >
        <Text allowFontScaling={false} style={styleValeur}>
          {valeur}
        </Text>
        <Text allowFontScaling={false} style={[styleUnite, { marginLeft: 6 * e }]}>
          {unite}
        </Text>
      </View>
      <Texte x={100} y={96} taille={16} poids={500} couleur={couleurs.secondaire} largeur={220}>
        {consigne(guidage.etape)}
      </Texte>
      {puis ? (
        <>
          <Icone
            nom={puis.icone}
            couleur={couleurs.secondaire}
            taille={16}
            trait={2}
            x={100}
            y={106}
          />
          <Texte x={120} y={119} taille={13} poids={500} couleur={couleurs.secondaire} largeur={200}>
            {puis.texte}
          </Texte>
        </>
      ) : null}
    </Boite>
  );
}

/** Version sur deux lignes, sous un bandeau ou en paysage (maquettes 15 et 23). */
export function CarteManoeuvreCompacte({ guidage }: { guidage: EtatGuidage }) {
  const { couleurs, paysage } = usePlan();
  const l = paysage ? 300 : 328;
  return (
    <Boite x={16} y={paysage ? 140 : 124} l={l} h={72} ancre={paysage ? 'gauche' : 'large'}>
      <Fond
        rayon={24}
        couleur={couleurs.carteManoeuvre}
        trait={couleurs.bordureManoeuvre}
      />
      <Fleche x={12} y={12} cote={48} rayon={14} icone={32} etape={guidage.etape} />
      <Texte x={76} y={40} taille={24} poids={700} couleur={couleurs.texte}>
        {texteDistance(guidage.distanceManoeuvreM)}
      </Texte>
      <Texte x={76} y={60} taille={14} poids={500} couleur={couleurs.secondaire} largeur={l - 88}>
        {consigne(guidage.etape)}
      </Texte>
    </Boite>
  );
}

function Fleche({
  x,
  y,
  cote,
  rayon,
  icone,
  etape,
}: {
  x: number;
  y: number;
  cote: number;
  rayon: number;
  icone: number;
  etape: Etape;
}) {
  const { e } = usePlan();
  const marge = (cote - icone) / 2;
  return (
    <View
      style={{ position: 'absolute', left: x * e, top: y * e, width: cote * e, height: cote * e }}
    >
      <Fond rayon={rayon} couleur={ORANGE} />
      <Icone
        nom={iconeManoeuvre(etape)}
        couleur={NOIR}
        taille={icone}
        trait={2.6}
        x={marge}
        y={marge}
      />
    </View>
  );
}
