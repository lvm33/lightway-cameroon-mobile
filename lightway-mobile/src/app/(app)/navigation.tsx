import React, { useEffect } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { BottomNavBar } from '@/components/BottomNavBar';
import { CameroonMap } from '@/components/navigation/CameroonMap';
import { GpsStatusBanner } from '@/components/navigation/GpsStatusBanner';
import { NextPointBanner } from '@/components/navigation/NextPointBanner';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { colors } from '@/constants/tokens';
import { useNavigation } from '@/context/NavigationContext';
import { useDesignScale } from '@/hooks/useDesignScale';
import { bearingToCardinal, formatDistanceMeters, formatDurationMinutes } from '@/utils/geo';

export default function NavigationScreen() {
  const router = useRouter();
  const { routeId } = useLocalSearchParams<{ routeId?: string }>();
  const scale = useDesignScale();
  const s = React.useMemo(() => makeStyles(scale), [scale]);
  const nav = useNavigation();

  useEffect(() => {
    if (routeId && nav.activeRoute?.id !== routeId) {
      nav.startNavigation(routeId);
    }
  }, [routeId, nav]);

  const route = nav.activeRoute ?? nav.routes.find((r) => r.id === routeId) ?? nav.routes[0];
  const progress = nav.progress;
  const heading = nav.position?.heading ?? 0;

  return (
    <SafeAreaView style={s.safeArea}>
      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.frame}>
          <View style={s.headerRow}>
            <Pressable onPress={() => router.back()} style={s.backBtn} accessibilityRole="button" accessibilityLabel="Retour">
              <Text style={s.backText}>‹</Text>
            </Pressable>
            <View style={s.headerTextWrap}>
              <Text style={s.title} numberOfLines={1}>Navigation</Text>
              <Text style={s.subtitle} numberOfLines={1}>{route ? `${route.from} → ${route.to}` : 'Choisir un itinéraire'}</Text>
            </View>
            <Pressable
              onPress={() => nav.setVoice(!nav.voiceEnabled)}
              style={[s.voiceBtn, !nav.voiceEnabled && s.voiceBtnMuted]}
              accessibilityRole="button"
              accessibilityLabel="Activer ou couper la voix"
            >
              <Text style={s.voiceBtnText}>{nav.voiceEnabled ? 'VOIX' : 'MUET'}</Text>
            </Pressable>
          </View>

          <View style={s.gpsWrap}>
            <GpsStatusBanner status={nav.gpsStatus} message={nav.gpsMessage} isSimulating={nav.isSimulating} />
          </View>

          <View style={s.mapWrap}>
            <CameroonMap
              width={266 * scale}
              height={250 * scale}
              route={route}
              position={nav.position}
              showMainAxes
              showCities
              follow={nav.followUser}
            />
            <Pressable onPress={nav.recenter} style={s.recenterBtn} accessibilityRole="button" accessibilityLabel="Recentrer">
              <Text style={s.recenterText}>◎</Text>
            </Pressable>
            {progress?.isOffRoute ? (
              <View style={s.reroutePill}>
                <Text style={s.rerouteText}>Hors itinéraire · recalcul…</Text>
              </View>
            ) : null}
          </View>

          <View style={s.nextWrap}>
            <NextPointBanner progress={progress} />
          </View>

          <View style={s.statsRow}>
            <Stat label="Distance" value={progress ? formatDistanceMeters(progress.distanceRemainingKm * 1000) : '--'} />
            <Stat label="Arrivée" value={progress ? formatDurationMinutes(progress.etaMinutes) : '--'} />
            <Stat label="Cap" value={nav.position ? `${bearingToCardinal(heading)} ${Math.round(heading)}°` : '--'} />
          </View>

          <View style={s.eventsBox}>
            <Text style={s.eventsTitle}>Événements sur le trajet</Text>
            <Text style={s.eventsText} numberOfLines={2}>
              {progress?.nextEvent
                ? `${progress.nextEvent.label} · ${formatDistanceMeters(progress.nextEventDistanceM ?? 0)} · ${progress.nextEvent.description}`
                : route?.events.length
                  ? `${route.events.length} alerte(s) configurée(s) sur cet axe.`
                  : 'Aucun événement signalé.'}
            </Text>
          </View>

          <View style={s.actions}>
            <AppButton
              title={nav.activeRoute ? 'Arrêter' : 'Démarrer'}
              onPress={() => {
                if (nav.activeRoute) nav.stopNavigation();
                else nav.startNavigation(route.id);
              }}
              variant={nav.activeRoute ? 'darkSurface' : 'primary'}
              scale={scale}
              style={s.actionBtn}
            />
            <AppButton
              title="Simuler"
              onPress={() => router.push({ pathname: '/(app)/simulator', params: { routeId: route.id } })}
              variant="secondary"
              scale={scale}
              style={s.actionBtn}
            />
          </View>

          <BottomNavBar />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const scale = useDesignScale();
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 6 * scale }}>
      <Text style={{ color: '#A3A3A3', fontFamily: 'Outfit_400Regular', fontSize: 8.5 * scale, lineHeight: 11 * scale }}>{label}</Text>
      <Text style={{ color: '#FFFFFF', fontFamily: 'Outfit_700Bold', fontSize: 12.5 * scale, lineHeight: 16 * scale, marginTop: 2 * scale }}>{value}</Text>
    </View>
  );
}

function makeStyles(scale: number) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.black },
    scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.black },
    frame: { width: DESIGN_WIDTH * scale, height: DESIGN_HEIGHT * scale, backgroundColor: colors.black, overflow: 'hidden' },
    headerRow: {
      position: 'absolute',
      left: 20 * scale,
      top: 18 * scale,
      width: 266 * scale,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8 * scale,
    },
    backBtn: {
      width: 30 * scale,
      height: 30 * scale,
      borderRadius: 15 * scale,
      backgroundColor: '#1A1A1A',
      borderWidth: 1,
      borderColor: '#333',
      alignItems: 'center',
      justifyContent: 'center',
    },
    backText: { color: colors.white, fontSize: 22 * scale, lineHeight: 24 * scale, marginTop: -2 * scale, fontFamily: 'Outfit_400Regular' },
    headerTextWrap: { flex: 1 },
    title: { color: colors.white, fontFamily: 'Outfit_800ExtraBold', fontSize: 20 * scale, lineHeight: 25 * scale },
    subtitle: { color: '#A3A3A3', fontFamily: 'Outfit_400Regular', fontSize: 10 * scale, lineHeight: 13 * scale },
    voiceBtn: {
      minWidth: 44 * scale,
      height: 28 * scale,
      borderRadius: 14 * scale,
      backgroundColor: 'rgba(250,126,2,0.16)',
      borderWidth: 1,
      borderColor: colors.orange,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8 * scale,
    },
    voiceBtnMuted: { backgroundColor: '#1A1A1A', borderColor: '#444' },
    voiceBtnText: { color: colors.white, fontFamily: 'Outfit_700Bold', fontSize: 8.5 * scale, lineHeight: 11 * scale },
    gpsWrap: { position: 'absolute', left: 20 * scale, top: 56 * scale, width: 266 * scale },
    mapWrap: { position: 'absolute', left: 20 * scale, top: 110 * scale, width: 266 * scale, height: 250 * scale },
    recenterBtn: {
      position: 'absolute',
      right: 10 * scale,
      top: 10 * scale,
      width: 30 * scale,
      height: 30 * scale,
      borderRadius: 15 * scale,
      backgroundColor: 'rgba(0,0,0,0.65)',
      borderWidth: 1,
      borderColor: '#444',
      alignItems: 'center',
      justifyContent: 'center',
    },
    recenterText: { color: colors.orange, fontSize: 16 * scale, lineHeight: 18 * scale, fontFamily: 'Outfit_700Bold' },
    reroutePill: {
      position: 'absolute',
      left: 10 * scale,
      bottom: 10 * scale,
      backgroundColor: 'rgba(122,46,29,0.92)',
      paddingHorizontal: 10 * scale,
      paddingVertical: 5 * scale,
      borderRadius: 999,
    },
    rerouteText: { color: '#FFFFFF', fontFamily: 'Outfit_600SemiBold', fontSize: 9 * scale, lineHeight: 12 * scale },
    nextWrap: { position: 'absolute', left: 20 * scale, top: 368 * scale, width: 266 * scale },
    statsRow: {
      position: 'absolute',
      left: 20 * scale,
      top: 434 * scale,
      width: 266 * scale,
      minHeight: 48 * scale,
      backgroundColor: '#1A1A1A',
      borderRadius: 14 * scale,
      borderWidth: 1,
      borderColor: '#2E2E2E',
      flexDirection: 'row',
      alignItems: 'center',
    },
    eventsBox: {
      position: 'absolute',
      left: 20 * scale,
      top: 490 * scale,
      width: 266 * scale,
      minHeight: 44 * scale,
      paddingHorizontal: 10 * scale,
      paddingVertical: 8 * scale,
      backgroundColor: '#141414',
      borderRadius: 12 * scale,
      borderWidth: 1,
      borderColor: '#242424',
    },
    eventsTitle: { color: '#A3A3A3', fontFamily: 'Outfit_600SemiBold', fontSize: 8.5 * scale, lineHeight: 11 * scale, textTransform: 'uppercase', letterSpacing: 0.5 * scale },
    eventsText: { color: '#F2F2F2', fontFamily: 'Outfit_400Regular', fontSize: 9.5 * scale, lineHeight: 13 * scale, marginTop: 3 * scale },
    actions: { position: 'absolute', left: 20 * scale, top: 542 * scale, width: 266 * scale, flexDirection: 'row', gap: 8 * scale },
    actionBtn: { flex: 1, height: 40 * scale, borderRadius: 20 * scale },
  });
}
