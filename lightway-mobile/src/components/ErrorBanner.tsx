import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/tokens';

interface ErrorBannerProps {
  message?: string | null;
  onRetry?: () => void;
  scale?: number;
}

export function ErrorBanner({ message, onRetry, scale = 1 }: ErrorBannerProps) {
  const styles = React.useMemo(() => createStyles(scale), [scale]);
  if (!message) return null;

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
      {onRetry && (
        <Pressable onPress={onRetry} style={styles.retryBtn}>
          <Text style={styles.retryLabel}>Réessayer</Text>
        </Pressable>
      )}
    </View>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    container: {
      marginBottom: 8 * scale,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8 * scale,
    },
    text: {
      flex: 1,
      fontFamily: 'Outfit_500Medium',
      fontSize: 10 * scale,
      color: colors.error,
    },
    retryBtn: {
      paddingHorizontal: 8 * scale,
      paddingVertical: 4 * scale,
    },
    retryLabel: {
      fontFamily: 'Outfit_700Bold',
      fontSize: 10 * scale,
      color: colors.error,
    },
  });
}
