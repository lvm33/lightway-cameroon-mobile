import React from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { colors } from '@/constants/tokens';
import { useDesignScale } from '@/hooks/useDesignScale';

export function BottomNavBar() {
  const router = useRouter();
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  return (
    <View
      style={[
        styles.nav,
        {
          left: 13 * scale,
          top: 601 * scale,
          width: 280 * scale,
          height: 56 * scale,
          borderRadius: 28 * scale,
          borderWidth: 1 * scale,
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            left: 124 * scale,
            top: 8 * scale,
            width: 90 * scale,
            height: 40 * scale,
            borderRadius: 20 * scale,
          },
        ]}
      />
      <Pressable
        onPress={() => router.navigate('/(app)')}
        style={[styles.navIconButton, { left: 26 * scale, top: 18 * scale, width: 20 * scale, height: 20 * scale }]}
        accessibilityRole="button"
        accessibilityLabel="Accueil"
      >
        <Image
          source={require('@/assets/images/icons/nav-home.svg')}
          style={styles.navIconFill}
          contentFit="contain"
        />
      </Pressable>
      <Pressable
        onPress={() => router.navigate('/(app)/settings')}
        style={[styles.navIconButton, { left: 85 * scale, top: 18 * scale, width: 20 * scale, height: 20 * scale }]}
        accessibilityRole="button"
        accessibilityLabel="Réglages"
      >
        <Image
          source={require('@/assets/images/icons/nav-sliders.svg')}
          style={styles.navIconFill}
          contentFit="contain"
        />
      </Pressable>
      <Pressable
        onPress={() => router.navigate('/(app)/coming-soon')}
        style={[styles.navCloudButton, { left: 124 * scale, top: 8 * scale, width: 90 * scale, height: 40 * scale }]}
        accessibilityRole="button"
        accessibilityLabel="Zones hors connexion"
      >
        <Image
          source={require('@/assets/images/icons/nav-cloud.svg')}
          style={[styles.navCloudIcon, { left: 35 * scale, top: 10 * scale, width: 20 * scale, height: 20 * scale }]}
          contentFit="contain"
        />
      </Pressable>
      <Pressable
        onPress={() => router.navigate('/(app)/favorites')}
        style={[styles.navIconButton, { left: 233 * scale, top: 18 * scale, width: 20 * scale, height: 20 * scale }]}
        accessibilityRole="button"
        accessibilityLabel="Favoris"
      >
        <Image
          source={require('@/assets/images/icons/nav-user.svg')}
          style={styles.navIconFill}
          contentFit="contain"
        />
      </Pressable>
    </View>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    nav: {
      position: 'absolute',
      backgroundColor: '#171717',
      borderColor: '#262626',
    },
    pill: {
      position: 'absolute',
      backgroundColor: colors.orange,
    },
    navIconButton: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    navIconFill: {
      width: '100%',
      height: '100%',
    },
    navCloudButton: {
      position: 'absolute',
    },
    navCloudIcon: {
      position: 'absolute',
    },
  });
}
