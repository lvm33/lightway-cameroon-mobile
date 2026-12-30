import React, { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { BottomNavBar } from '@/components/BottomNavBar';
import { BrandLogo } from '@/components/BrandLogo';
import { CameroonMap } from '@/components/navigation/CameroonMap';
import { GpsStatusBanner } from '@/components/navigation/GpsStatusBanner';
import { NextPointBanner } from '@/components/navigation/NextPointBanner';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { colors } from '@/constants/tokens';
import { useNavigation } from '@/context/NavigationContext';
import { useDesignScale } from '@/hooks/useDesignScale';
import { formatDistanceMeters } from '@/utils/geo';

export default function MapHomeScreen() {
  const router = useRouter();
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);
  const nav = useNavigation();
  const [selectedRouteId, setSelectedRouteId] = useState(nav.activeRoute?.id ?? nav.routes[0]?.id ?? 'yd-n3');

  const selectedRoute = nav.routes.find((r) => r.id === selectedRouteId) ?? nav.routes[0];
  const displayRoute = nav.activeRoute ?? selectedRoute ?? null;
  const position = nav.position;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.frame}>
          <View style={[styles.logoSlot, { left: 20 * scale, top: 20 * scale }]}>
            <BrandLogo scale={scale} />
          </View>

          <Text style={styles.title}>Carte</Text>
          <Text style={styles.subtitle}>
            {nav.activeRoute ? `Navigation active · ${nav.activeRoute.name}` : 'Grands axes du Cameroun · position en temps réel'}
          </Text>

          <View style={styles.gpsWrap}>
            <GpsStatusBanner status={nav.gpsStatus} message={nav.gpsMessage} isSimulating={nav.isSimulating} />
          </View>

          <View style={styles.mapWrap}>
            <CameroonMap
              width={266 * scale}
              height={248 * scale}
              route={displayRoute}
              position={position}
              showMainAxes
              showCities
              follow={!nav.activeRoute}
            />
            {position ? (
              <View style={styles.positionPill}>
                <Text style={styles.positionPillText}>
                  {position.source === 'simulator' ? 'Simulation' : position.source === 'estimated' ? 'Position estimée' : 'Ma position'}
                  {position.accuracyM ? ` · ±${Math.round(position.accuracyM)} m` : ''}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.routeRow}>
            {nav.routes.map((route) => {
              const active = route.id === selectedRouteId;
              return (
                <Pressable
                  key={route.id}
                  onPress={() => setSelectedRouteId(route.id)}
                  style={[styles.routeChip, active && styles.routeChipActive]}
                  accessibilityRole="button"
                  accessibilityLabel={route.name}
                >
                  <Text style={[styles.routeChipText, active && styles.routeChipTextActive]} numberOfLines={1}>
                    {route.from} → {route.to}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.nextWrap}>
            <NextPointBanner progress={nav.progress} />
          </View>

          <View style={styles.actions}>
            <AppButton
              title={nav.activeRoute ? 'Suivre la navigation' : 'Démarrer'}
              onPress={() => {
                if (!nav.activeRoute && selectedRoute) nav.startNavigation(selectedRoute.id);
                router.push('/(app)/navigation');
              }}
              scale={scale}
              style={styles.primaryAction}
            />
            <AppButton
              title="Simulateur"
              onPress={() => {
                if (selectedRoute) {
                  router.push({ pathname: '/(app)/simulator', params: { routeId: selectedRoute.id } });
                } else {
                  router.push('/(app)/simulator');
                }
              }}
              variant="darkSurface"
              scale={scale}
              style={styles.secondaryAction}
            />
          </View>

          {nav.progress ? (
            <Text style={styles.meta}>
              Restant {formatDistanceMeters(nav.progress.distanceRemainingKm * 1000)} · ETA {Math.max(0, Math.round(nav.progress.etaMinutes))} min
            </Text>
          ) : (
            <Text style={styles.meta}>Choisissez un axe, puis démarrez ou lancez le simulateur GPS.</Text>
          )}

          <BottomNavBar />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.black },
    scrollContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.black },
    frame: {
      width: DESIGN_WIDTH * scale,
      height: DESIGN_HEIGHT * scale,
      backgroundColor: colors.black,
      overflow: 'hidden',
    },
    logoSlot: { position: 'absolute' },
    title: {
      position: 'absolute',
      left: 20 * scale,
      top: 58 * scale,
      fontFamily: 'Outfit_800ExtraBold',
      fontSize: 24 * scale,
      lineHeight: 30 * scale,
      color: colors.white,
    },
    subtitle: {
      position: 'absolute',
      left: 20 * scale,
      top: 90 * scale,
      width: 266 * scale,
      fontFamily: 'Outfit_400Regular',
      fontSize: 10.5 * scale,
      lineHeight: 14 * scale,
      color: '#A3A3A3',
    },
    gpsWrap: {
      position: 'absolute',
      left: 20 * scale,
      top: 112 * scale,
      width: 266 * scale,
    },
    mapWrap: {
      position: 'absolute',
      left: 20 * scale,
      top: 164 * scale,
      width: 266 * scale,
      height: 248 * scale,
    },
    positionPill: {
      position: 'absolute',
      right: 8 * scale,
      bottom: 8 * scale,
      backgroundColor: 'rgba(0,0,0,0.62)',
      borderRadius: 999,
      paddingHorizontal: 8 * scale,
      paddingVertical: 4 * scale,
      borderWidth: 1,
      borderColor: '#333',
    },
    positionPillText: {
      color: '#F2F2F2',
      fontFamily: 'Outfit_500Medium',
      fontSize: 8.5 * scale,
      lineHeight: 11 * scale,
    },
    routeRow: {
      position: 'absolute',
      left: 20 * scale,
      top: 420 * scale,
      width: 266 * scale,
      flexDirection: 'row',
      gap: 8 * scale,
    },
    routeChip: {
      flex: 1,
      height: 28 * scale,
      borderRadius: 14 * scale,
      backgroundColor: '#1A1A1A',
      borderWidth: 1,
      borderColor: '#2E2E2E',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 6 * scale,
    },
    routeChipActive: {
      backgroundColor: 'rgba(250,126,2,0.16)',
      borderColor: colors.orange,
    },
    routeChipText: {
      color: '#A3A3A3',
      fontFamily: 'Outfit_500Medium',
      fontSize: 9 * scale,
      lineHeight: 12 * scale,
    },
    routeChipTextActive: {
      color: colors.orange,
      fontFamily: 'Outfit_700Bold',
    },
    nextWrap: {
      position: 'absolute',
      left: 20 * scale,
      top: 456 * scale,
      width: 266 * scale,
    },
    actions: {
      position: 'absolute',
      left: 20 * scale,
      top: 524 * scale,
      width: 266 * scale,
      flexDirection: 'row',
      gap: 8 * scale,
    },
    primaryAction: { flex: 1.2, height: 42 * scale, borderRadius: 21 * scale },
    secondaryAction: { flex: 0.8, height: 42 * scale, borderRadius: 21 * scale },
    meta: {
      position: 'absolute',
      left: 20 * scale,
      top: 572 * scale,
      width: 266 * scale,
      textAlign: 'center',
      color: '#8A8A8A',
      fontFamily: 'Outfit_400Regular',
      fontSize: 9 * scale,
      lineHeight: 12 * scale,
    },
  });
}
