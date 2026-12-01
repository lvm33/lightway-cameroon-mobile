import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polygon } from 'react-native-svg';
import { colors, fonts } from '../lib/theme';

type SymbolProps = { size?: number; color?: string };

/** Symbole seul : flèche de navigation dans un cercle ouvert (≥ 20 px, cf. charte 2.3) */
export function LightwaySymbol({ size = 40, color = colors.orange }: SymbolProps) {
  return (
    <Svg width={(size * 372) / 310} height={size} viewBox="0 0 372 310">
      <Path d="M27 129 A135 135 0 0 1 227 35" stroke={color} strokeWidth={30} fill="none" />
      <Path d="M30 187 A135 135 0 0 0 165 287" stroke={color} strokeWidth={30} fill="none" />
      <Polygon points="0,170 372,0 214,297 205,142" fill={color} />
    </Svg>
  );
}

/** Logo complet : symbole à gauche, « Lightway » au-dessus de « Cameroon » */
export function LightwayLogo({
  size = 34,
  symbolColor = colors.orange,
  textColor = colors.white,
}: {
  size?: number;
  symbolColor?: string;
  textColor?: string;
}) {
  return (
    <View style={styles.row}>
      <LightwaySymbol size={size} color={symbolColor} />
      <View style={{ marginLeft: size * 0.25 }}>
        <Text style={[styles.brand, { fontSize: size * 0.8, lineHeight: size * 0.85, color: textColor }]}>
          Lightway
        </Text>
        <Text style={[styles.sub, { fontSize: size * 0.34, color: textColor }]}>Cameroon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  brand: { fontFamily: fonts.medium, letterSpacing: -0.3 },
  sub: { fontFamily: fonts.regular, marginTop: 1 },
});
