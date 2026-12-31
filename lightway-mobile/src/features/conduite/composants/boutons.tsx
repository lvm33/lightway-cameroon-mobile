import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { NOIR, ORANGE } from '../carte/theme';
import { Icone, type NomIcone } from './Icone';
import { Boite, Fond, usePlan } from './plan';
import { Texte } from './Texte';

interface BoutonProps {
  /** Centre du bouton dans la maquette. */
  cx: number;
  cy: number;
  rayon: number;
  libelle: string;
  onPress: () => void;
  ancre?: 'gauche' | 'droite';
  bas?: boolean;
  children: ReactNode;
}

function Bouton({ cx, cy, rayon, libelle, onPress, ancre, bas, children }: BoutonProps) {
  return (
    <Boite x={cx - rayon} y={cy - rayon} l={2 * rayon} h={2 * rayon} ancre={ancre} bas={bas}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={libelle}
        onPress={onPress}
        style={({ pressed }) => [StyleSheet.absoluteFill, pressed && styles.presse]}
      >
        {children}
      </Pressable>
    </Boite>
  );
}

/** Bouton rond de 56 px : bordé sur la carte, plein dans la feuille basse. */
export function BoutonRond({
  icone,
  couleurIcone,
  dansFeuille,
  ...bouton
}: Omit<BoutonProps, 'rayon' | 'children'> & {
  icone: NomIcone;
  couleurIcone?: string;
  dansFeuille?: boolean;
}) {
  const { couleurs } = usePlan();
  return (
    <Bouton rayon={28} {...bouton}>
      <Fond
        rayon={28}
        couleur={dansFeuille ? couleurs.bouton : couleurs.surface}
        trait={dansFeuille ? undefined : couleurs.bordure}
      />
      <Icone nom={icone} couleur={couleurIcone ?? couleurs.texte} x={16} y={16} />
    </Bouton>
  );
}

/** Bouton Signaler de 84 px. */
export function BoutonSignaler(bouton: Pick<BoutonProps, 'cx' | 'cy' | 'bas' | 'onPress'>) {
  return (
    <Bouton rayon={42} ancre="droite" libelle="Signaler un danger" {...bouton}>
      <Fond rayon={42} couleur={ORANGE} trait={NOIR} epaisseur={3} />
      <Icone nom="danger" couleur={NOIR} taille={30} trait={2.4} x={27} y={18} />
      <Texte x={42} y={64} taille={13} poids={700} couleur={NOIR} ancre="milieu" largeur={84}>
        Signaler
      </Texte>
    </Bouton>
  );
}

const styles = StyleSheet.create({ presse: { opacity: 0.8 } });
