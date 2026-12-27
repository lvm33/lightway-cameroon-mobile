import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { SYMBOL_PATH, SYMBOL_WIDTH } from '@/components/auth/symbolPath';
import { colors, typography } from '@/constants/tokens';

/** Hauteur du symbole, en px de maquette. */
const MARK_H = 32;

interface BrandLogoProps {
  scale?: number;
}

export function BrandLogo({ scale = 1 }: BrandLogoProps) {
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  return (
    <View style={styles.row}>
      {/* Même tracé que sur les écrans de connexion et de démarrage. */}
      <Svg width={(SYMBOL_WIDTH / 100) * MARK_H * scale} height={MARK_H * scale} viewBox={`0 0 ${SYMBOL_WIDTH} 100`}>
        <Path d={SYMBOL_PATH} fill={colors.orange} />
      </Svg>
      <View style={styles.words}>
        <Text style={styles.wordmark}>Lightway</Text>
        <Text style={styles.country}>Cameroon</Text>
      </View>
    </View>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    words: {
      marginLeft: 5 * scale,
      marginTop: -1.5 * scale,
    },
    wordmark: {
      fontFamily: typography.bodyMedium.fontFamily,
      fontSize: 21 * scale,
      // 1,26 em, la hauteur réelle d'Outfit : en dessous, le « g » est coupé.
      lineHeight: 27 * scale,
      includeFontPadding: false,
      color: colors.white,
    },
    country: {
      fontFamily: typography.body.fontFamily,
      fontSize: 11.5 * scale,
      lineHeight: 20 * scale,
      marginTop: -6.5 * scale,
      color: colors.white,
    },
  });
}
