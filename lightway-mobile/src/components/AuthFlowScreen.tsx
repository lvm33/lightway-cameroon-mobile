import React from 'react';
import { Image } from 'expo-image';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { colors } from '@/constants/tokens';
import { useDesignScale } from '@/hooks/useDesignScale';

interface AuthFlowScreenProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  children: (scale: number) => React.ReactNode;
}

export function AuthFlowScreen({
  title,
  subtitle,
  onBack,
  children,
}: AuthFlowScreenProps) {
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.frame}>
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Retour"
              style={({ pressed }) => [
                styles.backCircle,
                {
                  left: 12 * scale,
                  top: 37 * scale,
                  width: 38 * scale,
                  height: 38 * scale,
                  borderRadius: 19 * scale,
                  borderWidth: 1 * scale,
                },
                pressed && styles.pressed,
              ]}
            >
              <Image
                source={require('@/assets/images/icons/back.svg')}
                style={[
                  styles.backIcon,
                  {
                    left: 9 * scale,
                    top: 9 * scale,
                    width: 20 * scale,
                    height: 20 * scale,
                  },
                ]}
                contentFit="contain"
              />
            </Pressable>

            <Text
              style={[
                styles.headerTitle,
                {
                  left: 64 * scale,
                  top: 46 * scale,
                  fontSize: 15.5 * scale,
                  lineHeight: 20 * scale,
                },
              ]}
            >
              {title}
            </Text>

            {subtitle ? (
              <Text
                numberOfLines={1}
                style={[
                  styles.headerSubtitle,
                  {
                    left: 20 * scale,
                    top: 79 * scale,
                    width: (DESIGN_WIDTH - 40) * scale,
                    fontSize: 10.5 * scale,
                    lineHeight: 16 * scale,
                  },
                ]}
              >
                {subtitle}
              </Text>
            ) : null}

            <View
              style={[
                styles.sheet,
                {
                  top: 100 * scale,
                  borderTopLeftRadius: 26 * scale,
                  borderTopRightRadius: 26 * scale,
                  paddingHorizontal: 20 * scale,
                  paddingTop: 20 * scale,
                },
              ]}
            >
              {children(scale)}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.black,
    },
    flex: {
      flex: 1,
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
    backCircle: {
      position: 'absolute',
      backgroundColor: '#1C1C1C',
      borderColor: '#333333',
      alignItems: 'center',
      justifyContent: 'center',
    },
    backIcon: {
      position: 'absolute',
    },
    headerTitle: {
      position: 'absolute',
      fontFamily: 'Outfit_600SemiBold',
      color: colors.white,
      includeFontPadding: false,
    },
    headerSubtitle: {
      position: 'absolute',
      fontFamily: 'Outfit_400Regular',
      color: '#A3A3A3',
      includeFontPadding: false,
    },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: colors.white,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
