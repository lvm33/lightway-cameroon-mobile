import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { BottomNavBar } from '@/components/BottomNavBar';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { colors } from '@/constants/tokens';
import { useDesignScale } from '@/hooks/useDesignScale';

interface SimpleScreenProps {
  title: string;
  subtitle: string;
  onReturnToZones: () => void;
  /** Réglage propre à l'écran, sous le bouton de retour. */
  action?: { title: string; onPress: () => void };
}

export function SimpleScreen({ title, subtitle, onReturnToZones, action }: SimpleScreenProps) {
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.frame}>
          <Text
            style={[
              styles.header,
              { left: 64 * scale, top: 46 * scale, fontSize: 15.5 * scale, lineHeight: 20 * scale },
            ]}
          >
            {title}
          </Text>

          <Text
            style={[
              styles.title,
              { top: 194 * scale, fontSize: 25 * scale, lineHeight: 32 * scale },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              styles.subtitle,
              { top: 234 * scale, fontSize: 11.8 * scale, lineHeight: 20 * scale },
            ]}
          >
            {subtitle}
          </Text>

          <AppButton
            title="Retour aux zones"
            onPress={onReturnToZones}
            scale={scale}
            style={[
              styles.button,
              {
                left: 20 * scale,
                top: 300 * scale,
                width: 266 * scale,
                height: 47 * scale,
                borderRadius: 24 * scale,
              },
            ]}
          />
          {action ? (
            <AppButton
              title={action.title}
              onPress={action.onPress}
              variant="darkSurface"
              scale={scale}
              style={[
                styles.button,
                {
                  left: 20 * scale,
                  top: 357 * scale,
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
    header: {
      position: 'absolute',
      fontFamily: 'Outfit_600SemiBold',
      color: colors.white,
      includeFontPadding: false,
    },
    title: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
      textAlign: 'center',
      fontFamily: 'Outfit_800ExtraBold',
      color: colors.white,
    },
    subtitle: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
      textAlign: 'center',
      fontFamily: 'Outfit_400Regular',
      color: '#AAAAAA',
    },
    button: {
      position: 'absolute',
    },
  });
}
