import React from 'react';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '@/constants/tokens';

interface BrandLogoProps {
  scale?: number;
}

export function BrandLogo({ scale = 1 }: BrandLogoProps) {
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  return (
    <View style={styles.row}>
      <Image
        source={require('@/assets/images/icons/logo-mark.svg')}
        style={styles.mark}
        contentFit="contain"
      />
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
    mark: {
      width: 35 * scale,
      height: 35 * scale,
    },
    words: {
      marginLeft: 5 * scale,
      marginTop: 2 * scale,
    },
    wordmark: {
      fontFamily: typography.bodyMedium.fontFamily,
      fontSize: 21 * scale,
      lineHeight: 20 * scale,
      color: colors.white,
    },
    country: {
      fontFamily: typography.body.fontFamily,
      fontSize: 11.5 * scale,
      lineHeight: 20 * scale,
      marginTop: -3 * scale,
      color: colors.white,
    },
  });
}
