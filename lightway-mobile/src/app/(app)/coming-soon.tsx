import React, { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/tokens';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { useDesignScale } from '@/hooks/useDesignScale';
import { AppButton } from '@/components/AppButton';
import { BottomNavBar } from '@/components/BottomNavBar';

export default function ComingSoonScreen() {
  const router = useRouter();
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);
  const [notified, setNotified] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.frame}>
          <View style={styles.background} pointerEvents="none">
            {[
              { size: 175, alpha: 0.015 },
              { size: 130, alpha: 0.025 },
              { size: 90, alpha: 0.04 },
              { size: 50, alpha: 0.065 },
            ].map((glow) => (
              <View
                key={glow.size}
                style={[
                  styles.glowCircle,
                  {
                    left: (153 - glow.size) * scale,
                    top: (197 - glow.size) * scale,
                    width: 2 * glow.size * scale,
                    height: 2 * glow.size * scale,
                    borderRadius: glow.size * scale,
                    backgroundColor: `rgba(250, 126, 2, ${glow.alpha})`,
                  },
                ]}
              />
            ))}
            {[0.02, 0.04, 0.06, 0.08, 0.1, 0.12].map((alpha, index) => (
              <View
                key={alpha}
                style={[
                  styles.glowBand,
                  {
                    top: (462 + index * 36.4) * scale,
                    height: 37 * scale,
                    backgroundColor: `rgba(250, 126, 2, ${alpha})`,
                  },
                ]}
              />
            ))}
          </View>

          <Text
            style={[
              styles.sectionLabel,
              { left: 64 * scale, top: 46 * scale, fontSize: 15.5 * scale, lineHeight: 20 * scale },
            ]}
          >
            Zones hors connexion
          </Text>

          <Image
            source={require('@/assets/images/icons/zones-illustration.svg')}
            style={[
              styles.illustration,
              { left: 53 * scale, top: 100 * scale, width: 198 * scale, height: 198 * scale },
            ]}
            contentFit="contain"
          />

          <View
            style={[
              styles.badge,
              {
                left: 99 * scale,
                top: 325 * scale,
                width: 108 * scale,
                height: 24 * scale,
                borderRadius: 12 * scale,
              },
            ]}
          >
            <Image
              source={require('@/assets/images/icons/cone.svg')}
              style={[
                styles.badgeIcon,
                { left: 12 * scale, top: 5 * scale, width: 13 * scale, height: 13 * scale },
              ]}
              contentFit="contain"
            />
            <Text style={[styles.badgeText, { left: 30 * scale, top: 2 * scale, fontSize: 9.5 * scale }]}>
              EN CHANTIER
            </Text>
          </View>

          <Text
            style={[
              styles.title,
              { top: 370 * scale, fontSize: 25 * scale, lineHeight: 20 * scale },
            ]}
          >
            Bientôt disponible
          </Text>
          <Text
            style={[
              styles.description,
              { top: 404 * scale, fontSize: 11.8 * scale, lineHeight: 20 * scale },
            ]}
          >
            Cette fonctionnalité est en chantier.
          </Text>
          <Text
            style={[
              styles.description,
              { top: 424 * scale, fontSize: 11.8 * scale, lineHeight: 20 * scale },
            ]}
          >
            Elle arrive dans une prochaine version.
          </Text>

          <AppButton
            title="Retour à l’accueil"
            onPress={() => router.replace('/(app)')}
            scale={scale}
            style={[
              styles.cta,
              {
                left: 20 * scale,
                top: 469 * scale,
                width: 266 * scale,
                height: 47 * scale,
                borderRadius: 24 * scale,
              },
            ]}
          />

          <Pressable
            onPress={() => setNotified(true)}
            style={({ pressed }) => [
              styles.ghostButton,
              {
                left: 20 * scale,
                top: 527 * scale,
                width: 266 * scale,
                height: 41 * scale,
                borderRadius: 21 * scale,
              },
              pressed && styles.pressed,
            ]}
          >
            <Image
              source={require('@/assets/images/icons/bell.svg')}
              style={[
                styles.ghostIcon,
                { left: 59 * scale, top: 13 * scale, width: 15 * scale, height: 15 * scale },
              ]}
              contentFit="contain"
            />
            <Text style={[styles.ghostText, { left: 85 * scale, top: 11 * scale, fontSize: 11 * scale }]}>
              {notified ? 'Notification activée ✓' : 'Me prévenir à sa sortie'}
            </Text>
          </Pressable>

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
    background: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
    },
    glowCircle: {
      position: 'absolute',
    },
    glowBand: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
    },
    sectionLabel: {
      position: 'absolute',
      fontFamily: 'Outfit_600SemiBold',
      color: colors.white,
    },
    illustration: {
      position: 'absolute',
    },
    badge: {
      position: 'absolute',
      backgroundColor: '#222222',
    },
    badgeIcon: {
      position: 'absolute',
    },
    badgeText: {
      position: 'absolute',
      fontFamily: 'Outfit_600SemiBold',
      color: colors.orange,
      lineHeight: 20 * scale,
    },
    title: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
      textAlign: 'center',
      fontFamily: 'Outfit_800ExtraBold',
      color: colors.white,
    },
    description: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
      textAlign: 'center',
      fontFamily: 'Outfit_400Regular',
      color: '#AAAAAA',
    },
    cta: {
      position: 'absolute',
    },
    ghostButton: {
      position: 'absolute',
      backgroundColor: '#252525',
    },
    ghostIcon: {
      position: 'absolute',
    },
    ghostText: {
      position: 'absolute',
      fontFamily: 'Outfit_600SemiBold',
      color: colors.white,
      lineHeight: 20 * scale,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
