import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LightwayLogo } from './LightwayLogo';
import { colors, fonts, radius } from '../lib/theme';

type Props = {
  title: string;
  subtitle?: React.ReactNode;
  eyebrow?: string;
  onBack?: () => void;
  children: React.ReactNode;
};

/** Gabarit commun : en-tête noir/orange + feuille blanche arrondie */
export function AuthShell({ title, subtitle, eyebrow, onBack, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#000000', '#000000', '#7A3C00']}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 14 }]}
      >
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            style={styles.back}
            hitSlop={8}
          >
            <Feather name="arrow-left" size={20} color={colors.white} />
          </Pressable>
        ) : (
          <LightwayLogo size={34} />
        )}
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </LinearGradient>

      <KeyboardAvoidingView style={styles.kav} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.sheet}
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 28 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black },
  header: { paddingHorizontal: 20, paddingBottom: 48 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  eyebrow: {
    marginTop: 14,
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: colors.orange,
  },
  title: { marginTop: 14, fontFamily: fonts.bold, fontSize: 26, color: colors.white, letterSpacing: -0.3 },
  subtitle: { marginTop: 6, fontFamily: fonts.regular, fontSize: 14, color: colors.grey },
  kav: { flex: 1, marginTop: -radius.sheet },
  sheet: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
});
