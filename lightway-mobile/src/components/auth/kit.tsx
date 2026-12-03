/**
 * Primitives des écrans d'authentification : chaque élément est placé en coordonnées de
 * maquette (cadre 360 × 800), comme dans les générateurs des fichiers SVG, puis mis à
 * l'échelle de l'écran. Les textes sont positionnés par leur ligne de base.
 */
import React, { createContext, useContext } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type TextStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { C, FONT, LINE, MH, MW, type Weight } from './design';

/** Largeur maximale du cadre (tablette, web) : au-delà, le cadre est centré. */
const MAX_WIDTH = 430;

const ScaleContext = createContext(1);

/** Échelle courante : 1 px de maquette = `useScale()` px d'écran. */
export const useScale = () => useContext(ScaleContext);

/** Cadre de 360 × 800 px de maquette, mis à l'échelle de la largeur de l'écran. */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const frameWidth = Math.min(width, MAX_WIDTH);
  const s = frameWidth / MW;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          bounces={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <ScaleContext.Provider value={s}>
            <View style={{ width: frameWidth, height: MH * s }}>{children}</View>
          </ScaleContext.Provider>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ------------------------------------------------------------------ texte

type Anchor = 'start' | 'middle' | 'end';

interface DTextProps {
  /** Abscisse du début, du milieu ou de la fin du texte selon `anchor`. */
  x: number;
  /** Ligne de base du texte. */
  y: number;
  size: number;
  weight?: Weight;
  color?: string;
  anchor?: Anchor;
  underline?: boolean;
  onPress?: () => void;
  accessibilityRole?: 'link' | 'button' | 'text' | 'alert';
  children: React.ReactNode;
}

/** Texte placé comme un <text> SVG : (x, y) désigne la ligne de base. */
export function DText({
  x,
  y,
  size,
  weight = 400,
  color = C.white,
  anchor = 'start',
  underline,
  onPress,
  accessibilityRole,
  children,
}: DTextProps) {
  const s = useScale();
  const box: TextStyle =
    anchor === 'start'
      ? { left: x * s }
      : anchor === 'middle'
        ? { left: (x - MW / 2) * s, width: MW * s, textAlign: 'center' }
        : { right: (MW - x) * s, textAlign: 'right' };

  return (
    <Text
      onPress={onPress}
      accessibilityRole={accessibilityRole ?? (onPress ? 'link' : undefined)}
      suppressHighlighting
      style={[
        styles.text,
        box,
        {
          top: (y - size) * s,
          fontSize: size * s,
          lineHeight: size * LINE * s,
          fontFamily: FONT[weight],
          color,
          textDecorationLine: underline ? 'underline' : 'none',
        },
      ]}
    >
      {children}
    </Text>
  );
}

/** Segment d'une ligne de texte mixte (couleur ou graisse différente, lien). */
export function Span({
  color,
  weight = 400,
  onPress,
  children,
}: {
  color: string;
  weight?: Weight;
  onPress?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Text
      onPress={onPress}
      accessibilityRole={onPress ? 'link' : undefined}
      suppressHighlighting
      style={{ color, fontFamily: FONT[weight] }}
    >
      {children}
    </Text>
  );
}

/** Ligne centrée composée de segments, comme `mixed_line` dans les maquettes. */
export function MixedLine({ y, size, children }: { y: number; size: number; children: React.ReactNode }) {
  return (
    <DText x={MW / 2} y={y} size={size} anchor="middle">
      {children}
    </DText>
  );
}

// ------------------------------------------------------------------ formes

interface DRectProps {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  fill?: string;
  stroke?: string;
  sw?: number;
  style?: object;
  children?: React.ReactNode;
}

/**
 * Rectangle de maquette. En SVG, le contour est centré sur le bord ; en React Native il est
 * intérieur : on agrandit donc la vue d'un demi-contour de chaque côté.
 */
export function DRect({ x, y, w, h, r = 0, fill = 'transparent', stroke, sw = 1, style, children }: DRectProps) {
  const s = useScale();
  const half = stroke ? sw / 2 : 0;
  return (
    <View
      pointerEvents={children ? 'box-none' : 'none'}
      style={[
        {
          position: 'absolute',
          left: (x - half) * s,
          top: (y - half) * s,
          width: (w + 2 * half) * s,
          height: (h + 2 * half) * s,
          borderRadius: (r + half) * s,
          backgroundColor: fill,
          borderWidth: stroke ? sw * s : 0,
          borderColor: stroke,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.black },
  content: { flexGrow: 1, alignItems: 'center', backgroundColor: C.black },
  text: { position: 'absolute', includeFontPadding: false },
});
