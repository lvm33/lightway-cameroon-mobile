import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RoadworksIllustration } from '../components/RoadworksIllustration';
import { PrimaryButton } from '../components/ui';
import { colors, fonts, radius } from '../lib/theme';

type TabKey = 'home' | 'routes' | 'zones' | 'profile';

const TABS: { key: TabKey; icon: React.ComponentProps<typeof Feather>['name']; label: string }[] = [
  { key: 'home', icon: 'home', label: 'Accueil' },
  { key: 'routes', icon: 'git-merge', label: 'Itinéraires' },
  { key: 'zones', icon: 'download-cloud', label: 'Zones' },
  { key: 'profile', icon: 'user', label: 'Profil' },
];

export default function ZonesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#000000', '#000000', '#5A2B00']}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* En-tête */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/login'))}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          hitSlop={8}
        >
          <Feather name="arrow-left" size={20} color={colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Zones hors connexion</Text>
      </View>

      {/* Contenu */}
      <View style={styles.content}>
        <RoadworksIllustration size={210} />

        <View style={styles.badge}>
          <Feather name="tool" size={12} color={colors.orange} />
          <Text style={styles.badgeText}>EN CHANTIER</Text>
        </View>

        <Text style={styles.title}>Bientôt disponible</Text>
        <Text style={styles.body}>
          Cette fonctionnalité est en chantier.{'\n'}Elle arrive dans une prochaine version.
        </Text>

        <View style={styles.actions}>
          <PrimaryButton label="Retour à l'accueil" onPress={() => router.replace('/login')} />
          <PrimaryButton label="Me prévenir à sa sortie" variant="dark" icon="bell" />
        </View>
      </View>

      {/* Barre de navigation */}
      <View style={[styles.tabBarWrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.tabBar}>
          {TABS.map((t) => {
            const active = t.key === 'zones';
            return (
              <Pressable
                key={t.key}
                accessibilityRole="button"
                accessibilityLabel={t.label}
                accessibilityState={{ selected: active }}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Feather name={t.icon} size={20} color={active ? colors.black : colors.grey} />
                {active ? <Text style={styles.tabLabel}>{t.label}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.white },

  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  badge: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 0.5, color: colors.orange },
  title: { marginTop: 16, fontFamily: fonts.bold, fontSize: 32, color: colors.white, letterSpacing: -0.4 },
  body: {
    marginTop: 10,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: '#D0D0D0',
  },
  actions: { alignSelf: 'stretch', marginTop: 28, gap: 12 },

  tabBarWrap: { paddingHorizontal: 20 },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.dark,
    borderRadius: 32,
    padding: 8,
  },
  tab: { height: 48, minWidth: 56, paddingHorizontal: 16, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  tabActive: { backgroundColor: colors.orange },
  tabLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.black },
});
