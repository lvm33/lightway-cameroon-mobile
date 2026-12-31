import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type CouleursInterface, INTERFACE, type ThemeConduite } from '../carte/theme';

/** Cadres des maquettes : 360 × 800 en portrait, 800 × 360 en paysage. */
const GRAND = 800;
const PETIT = 360;
/** Les maquettes réservent déjà cette hauteur à la barre d'état du téléphone. */
const BARRE_ETAT = 36;

export interface Plan {
  /** Pixels de l'écran pour un pixel de la maquette. */
  e: number;
  paysage: boolean;
  /** Écran, en pixels. */
  largeur: number;
  hauteur: number;
  /** Cadre de la maquette. */
  cadre: { l: number; h: number };
  marges: { haut: number; bas: number; gauche: number; droite: number };
  theme: ThemeConduite;
  couleurs: CouleursInterface;
}

const ContextePlan = createContext<Plan | null>(null);

export function FournisseurPlan({
  theme,
  children,
}: {
  theme: ThemeConduite;
  children: ReactNode;
}) {
  const { width, height } = useWindowDimensions();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const plan = useMemo<Plan>(() => {
    const paysage = width > height;
    const cadre = paysage ? { l: GRAND, h: PETIT } : { l: PETIT, h: GRAND };
    const e = Math.min(width / cadre.l, height / cadre.h);
    return {
      e,
      paysage,
      largeur: width,
      hauteur: height,
      cadre,
      marges: {
        haut: Math.max(0, top - (paysage ? 0 : BARRE_ETAT * e)),
        bas: bottom,
        gauche: left,
        droite: right,
      },
      theme,
      couleurs: INTERFACE[theme],
    };
  }, [width, height, top, bottom, left, right, theme]);
  return <ContextePlan.Provider value={plan}>{children}</ContextePlan.Provider>;
}

export function usePlan(): Plan {
  const plan = useContext(ContextePlan);
  if (!plan) throw new Error('usePlan demande un FournisseurPlan');
  return plan;
}

interface BoiteProps {
  /** Coordonnées de la maquette. */
  x: number;
  y: number;
  l: number;
  h: number;
  /**
   * Bords auxquels la boîte reste attachée quand l'écran n'a pas les proportions de la maquette.
   * « large » : attachée à gauche et à droite.
   */
  ancre?: 'gauche' | 'droite' | 'large';
  bas?: boolean;
  style?: ViewStyle;
  children?: ReactNode;
}

/** Zone placée aux coordonnées de la maquette, mise à l'échelle de l'écran. */
export function Boite({ x, y, l, h, ancre = 'gauche', bas, style, children }: BoiteProps) {
  const { e, cadre, marges } = usePlan();
  const position: ViewStyle = {
    position: 'absolute',
    height: h * e,
    ...(ancre !== 'droite' && { left: x * e + marges.gauche }),
    ...(ancre !== 'gauche' && { right: (cadre.l - x - l) * e + marges.droite }),
    ...(ancre !== 'large' && { width: l * e }),
    ...(bas
      ? { bottom: (cadre.h - y - h) * e + marges.bas }
      : { top: y * e + marges.haut }),
  };
  return <View style={[position, styles.passant, style]}>{children}</View>;
}

/** Fond d'une forme : comme en SVG, le trait est centré sur le bord. */
export function Fond({
  rayon,
  couleur,
  trait,
  epaisseur = 1,
}: {
  rayon: number;
  couleur: string;
  trait?: string;
  epaisseur?: number;
}) {
  const { e } = usePlan();
  const bord = trait ? (epaisseur * e) / 2 : 0;
  return (
    <View
      style={{
        position: 'absolute',
        top: -bord,
        right: -bord,
        bottom: -bord,
        left: -bord,
        borderRadius: rayon * e + bord,
        backgroundColor: couleur,
        borderWidth: bord * 2,
        borderColor: trait,
      }}
    />
  );
}

const styles = StyleSheet.create({ passant: { pointerEvents: 'box-none' } });
