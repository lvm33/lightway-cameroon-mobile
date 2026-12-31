import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { BottomNavBar } from '@/components/BottomNavBar';
import { BrandLogo } from '@/components/BrandLogo';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { colors } from '@/constants/tokens';
import { useAuth } from '@/context/AuthContext';
import { useDesignScale } from '@/hooks/useDesignScale';

export default function AppHomeScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.frame}>
          <View style={[styles.logoSlot, { left: 20 * scale, top: 42 * scale }]}>
            <BrandLogo scale={scale} />
          </View>

          <Text
            style={[
              styles.title,
              {
                left: 20 * scale,
                top: 100 * scale,
                fontSize: 25 * scale,
                lineHeight: 30 * scale,
              },
            ]}
          >
            Accueil
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.subtitle,
              {
                left: 20 * scale,
                top: 138 * scale,
                width: (DESIGN_WIDTH - 40) * scale,
                fontSize: 11.8 * scale,
                lineHeight: 20 * scale,
              },
            ]}
          >
            Carte, navigation et alertes restent accessibles.
          </Text>

          <AppButton
            title="Ouvrir la carte"
            onPress={() => router.push('/(app)/conduite')}
            scale={scale}
            style={[
              styles.button,
              {
                left: 20 * scale,
                top: 210 * scale,
                width: 266 * scale,
                height: 47 * scale,
                borderRadius: 24 * scale,
              },
            ]}
          />
          <AppButton
            title="Zones hors connexion"
            onPress={() => router.replace('/(app)/coming-soon')}
            variant="darkSurface"
            scale={scale}
            style={[
              styles.button,
              {
                left: 20 * scale,
                top: 267 * scale,
                width: 266 * scale,
                height: 47 * scale,
                borderRadius: 24 * scale,
              },
            ]}
          />
          <AppButton
            title="Se déconnecter"
            onPress={() => void logout()}
            variant="darkSurface"
            scale={scale}
            style={[
              styles.button,
              {
                left: 20 * scale,
                top: 324 * scale,
                width: 266 * scale,
                height: 47 * scale,
                borderRadius: 24 * scale,
              },
            ]}
          />
          {__DEV__ ? (
            <AppButton
              title="Simulateur GPS"
              onPress={() => router.push('/(app)/simulateur')}
              variant="darkSurface"
              scale={scale}
              style={[
                styles.button,
                {
                  left: 20 * scale,
                  top: 381 * scale,
                  width: 266 * scale,
                  height: 47 * scale,
                  borderRadius: 24 * scale,
                },
              ]}
            />
          ) : null}
          <BottomNavBar />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.black,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.black,
    },
    frame: {
      width: DESIGN_WIDTH * scale,
      height: DESIGN_HEIGHT * scale,
      backgroundColor: colors.black,
      overflow: 'hidden',
    },
    logoSlot: {
      position: 'absolute',
    },
    title: {
      position: 'absolute',
      fontFamily: 'Outfit_800ExtraBold',
      color: colors.white,
    },
    subtitle: {
      position: 'absolute',
      fontFamily: 'Outfit_400Regular',
      color: '#A3A3A3',
      includeFontPadding: false,
    },
    button: {
      position: 'absolute',
    },
  });
}
