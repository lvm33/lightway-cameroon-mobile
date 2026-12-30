import React, { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { BottomNavBar } from '@/components/BottomNavBar';
import { CameroonMap } from '@/components/navigation/CameroonMap';
import { NextPointBanner } from '@/components/navigation/NextPointBanner';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { colors } from '@/constants/tokens';
import { useNavigation } from '@/context/NavigationContext';
import { useDesignScale } from '@/hooks/useDesignScale';
import { progressPercent } from '@/services/navigation/simulator';
import { formatDistanceMeters, formatDurationMinutes } from '@/utils/geo';

const SPEEDS = [40, 70, 100];

export default function SimulatorScreen() {
  const router = useRouter();
  const { routeId } = useLocalSearchParams<{ routeId?: string }>();
  const scale = useDesignScale();
  const s = React.useMemo(() => makeStyles(scale), [scale]);
  const nav = useNavigation();
  const [userSelectedRouteId, setUserSelectedRouteId] = useState<string | null>(routeId ?? null);

  const selectedRouteId = routeId ?? userSelectedRouteId ?? nav.activeRoute?.id ?? nav.routes[0]?.id ?? 'yd-n3';
  const selectedRoute = nav.routes.find((r) => r.id === selectedRouteId) ?? nav.routes[0];
  const isCurrent = nav.isSimulating && nav.simulator?.route.id === selectedRoute.id;

  const onPlay = () => {
    if (!isCurrent) {
      nav.startSimulation(selectedRoute.id);
      return;
    }
    if (nav.simulator?.playing) nav.pauseSimulation();
    else nav.resumeSimulation();
  };

  const sim = isCurrent ? nav.simulator : null;
  const pct = sim ? progressPercent(sim) : 0;

  return (
    <SafeAreaView style={s.safeArea}>
      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.frame}>
          <View style={s.headerRow}>
            <Pressable onPress={() => router.back()} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Retour">
              <Text style={s.backText}>‹</Text>
            </Pressable>
            <View style={s.headerTextWrap}>
              <Text style={s.title}>Simulateur GPS</Text>
              <Text style={s.subtitle}>Rejouer un trajet camerounais sans rouler</Text>
            </View>
          </View>

          <View style={s.routeRow}>
            {nav.routes.map((route) => {
              const active = route.id === selectedRouteId;
              return (
                <Pressable key={route.id} onPress={() => setUserSelectedRouteId(route.id)} style={[s.routeChip, active && s.routeChipActive]}>
                  <Text style={[s.routeChipText, active && s.routeChipTextActive]} numberOfLines={1}>
                    {route.from} → {route.to}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={s.mapWrap}>
            <CameroonMap
              width={266 * scale}
              height={235 * scale}
              route={selectedRoute}
              position={nav.position?.source === 'simulator' || isCurrent ? nav.position : null}
              showMainAxes
              showCities
            />
          </View>

          <View style={s.progressBox}>
            <View style={s.progressTop}>
              <Text style={s.progressLabel}>Progression du trajet</Text>
              <Text style={s.progressValue}>{Math.round(pct)}%</Text>
            </View>
            <View style={s.progressTrack}>
              <View style={[s.progressFill, { width: `${pct}%` }]} />
            </View>
            <Text style={s.progressMeta}>
              {selectedRoute.name} · {selectedRoute.distanceKm} km · {formatDurationMinutes(selectedRoute.typicalMinutes)}
            </Text>
          </View>

          <View style={s.speedRow}>
            <Text style={s.speedLabel}>Vitesse simulée</Text>
            <View style={s.speedChips}>
              {SPEEDS.map((speed) => {
                const active = (sim?.speedKmh ?? 70) === speed;
                return (
                  <Pressable key={speed} onPress={() => nav.setSimulationSpeed(speed)} style={[s.speedChip, active && s.speedChipActive]}>
                    <Text style={[s.speedChipText, active && s.speedChipTextActive]}>{speed} km/h</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={s.nextWrap}>
            <NextPointBanner progress={nav.progress} />
          </View>

          <View style={s.actions}>
            <AppButton
              title={!isCurrent ? 'Lancer' : sim?.playing ? 'Pause' : 'Reprendre'}
              onPress={onPlay}
              scale={scale}
              style={s.actionBtn}
            />
            <AppButton
              title="Rejouer"
              onPress={() => {
                if (isCurrent) nav.resetSimulation();
                else nav.startSimulation(selectedRoute.id);
              }}
              variant="darkSurface"
              scale={scale}
              style={s.actionBtn}
            />
          </View>

          <View style={s.footerRow}>
            <Text style={s.footerText} numberOfLines={2}>
              {nav.progress
                ? `Reste ${formatDistanceMeters(nav.progress.distanceRemainingKm * 1000)} · ETA ${Math.max(0, Math.round(nav.progress.etaMinutes))} min`
                : 'Lancez la simulation pour tester les alertes, la voix et le recalcul.'}
            </Text>
            <Pressable onPress={() => router.push({ pathname: '/(app)/navigation', params: { routeId: selectedRoute.id } })}>
              <Text style={s.link}>Ouvrir navigation</Text>
            </Pressable>
          </View>

          <BottomNavBar />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(scale: number) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.black },
    scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.black },
    frame: { width: DESIGN_WIDTH * scale, height: DESIGN_HEIGHT * scale, backgroundColor: colors.black, overflow: 'hidden' },
    headerRow: { position: 'absolute', left: 20 * scale, top: 18 * scale, width: 266 * scale, flexDirection: 'row', alignItems: 'center', gap: 8 * scale },
    backBtn: { width: 30 * scale, height: 30 * scale, borderRadius: 15 * scale, backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#333', alignItems: 'center', justifyContent: 'center' },
    backText: { color: colors.white, fontSize: 22 * scale, lineHeight: 24 * scale, marginTop: -2 * scale, fontFamily: 'Outfit_400Regular' },
    headerTextWrap: { flex: 1 },
    title: { color: colors.white, fontFamily: 'Outfit_800ExtraBold', fontSize: 20 * scale, lineHeight: 25 * scale },
    subtitle: { color: '#A3A3A3', fontFamily: 'Outfit_400Regular', fontSize: 10 * scale, lineHeight: 13 * scale },
    routeRow: { position: 'absolute', left: 20 * scale, top: 58 * scale, width: 266 * scale, flexDirection: 'row', gap: 8 * scale },
    routeChip: { flex: 1, height: 26 * scale, borderRadius: 13 * scale, backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2E2E2E', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 * scale },
    routeChipActive: { backgroundColor: 'rgba(250,126,2,0.16)', borderColor: colors.orange },
    routeChipText: { color: '#A3A3A3', fontFamily: 'Outfit_500Medium', fontSize: 8.8 * scale, lineHeight: 12 * scale },
    routeChipTextActive: { color: colors.orange, fontFamily: 'Outfit_700Bold' },
    mapWrap: { position: 'absolute', left: 20 * scale, top: 92 * scale, width: 266 * scale, height: 235 * scale },
    progressBox: { position: 'absolute', left: 20 * scale, top: 334 * scale, width: 266 * scale },
    progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    progressLabel: { color: '#A3A3A3', fontFamily: 'Outfit_500Medium', fontSize: 9.5 * scale, lineHeight: 12 * scale },
    progressValue: { color: colors.orange, fontFamily: 'Outfit_700Bold', fontSize: 11 * scale, lineHeight: 14 * scale },
    progressTrack: { marginTop: 6 * scale, height: 6 * scale, borderRadius: 3 * scale, backgroundColor: '#2A2A2A', overflow: 'hidden' },
    progressFill: { height: 6 * scale, borderRadius: 3 * scale, backgroundColor: colors.orange },
    progressMeta: { marginTop: 5 * scale, color: '#8A8A8A', fontFamily: 'Outfit_400Regular', fontSize: 9 * scale, lineHeight: 12 * scale },
    speedRow: { position: 'absolute', left: 20 * scale, top: 390 * scale, width: 266 * scale, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    speedLabel: { color: '#A3A3A3', fontFamily: 'Outfit_500Medium', fontSize: 9.5 * scale, lineHeight: 12 * scale },
    speedChips: { flexDirection: 'row', gap: 6 * scale },
    speedChip: { minWidth: 44 * scale, height: 24 * scale, borderRadius: 12 * scale, backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2E2E2E', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 * scale },
    speedChipActive: { borderColor: colors.orange, backgroundColor: 'rgba(250,126,2,0.14)' },
    speedChipText: { color: '#A3A3A3', fontFamily: 'Outfit_500Medium', fontSize: 8.5 * scale, lineHeight: 11 * scale },
    speedChipTextActive: { color: colors.orange, fontFamily: 'Outfit_700Bold' },
    nextWrap: { position: 'absolute', left: 20 * scale, top: 422 * scale, width: 266 * scale },
    actions: { position: 'absolute', left: 20 * scale, top: 490 * scale, width: 266 * scale, flexDirection: 'row', gap: 8 * scale },
    actionBtn: { flex: 1, height: 40 * scale, borderRadius: 20 * scale },
    footerRow: { position: 'absolute', left: 20 * scale, top: 538 * scale, width: 266 * scale, flexDirection: 'row', alignItems: 'center', gap: 8 * scale },
    footerText: { flex: 1, color: '#8A8A8A', fontFamily: 'Outfit_400Regular', fontSize: 9 * scale, lineHeight: 12 * scale },
    link: { color: colors.orange, fontFamily: 'Outfit_700Bold', fontSize: 9.5 * scale, lineHeight: 12 * scale, textDecorationLine: 'underline' },
  });
}
