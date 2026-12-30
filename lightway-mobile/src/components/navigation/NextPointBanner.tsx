import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/tokens';
import { useDesignScale } from '@/hooks/useDesignScale';
import type { NavigationProgress } from '@/types/navigation';
import { formatDistanceMeters } from '@/utils/geo';

interface Props {
  progress: NavigationProgress | null;
}

function kindIcon(type?: string) {
  switch (type) {
    case 'turn-left':
      return '↰';
    case 'turn-right':
      return '↱';
    case 'arrive':
      return '⚑';
    case 'depart':
      return '●';
    default:
      return '↑';
  }
}

export function NextPointBanner({ progress }: Props) {
  const scale = useDesignScale();
  const s = React.useMemo(() => makeStyles(scale), [scale]);

  const nextManeuver = progress?.nextManeuver;
  const nextEvent = progress?.nextEvent;
  const maneuverDistance = progress?.nextManeuverDistanceM;
  const eventDistance = progress?.nextEventDistanceM;

  // Afficher le point le plus proche (manœuvre ou événement/alerte)
  const showEvent =
    nextEvent && eventDistance != null && (maneuverDistance == null || eventDistance <= maneuverDistance);

  const title = showEvent ? nextEvent?.label ?? 'Prochain point' : 'Prochaine manœuvre';
  const main = showEvent
    ? nextEvent?.description ?? 'Alerte à venir'
    : nextManeuver?.instruction ?? 'Démarrez la navigation pour voir la prochaine étape.';
  const distance = showEvent ? eventDistance : maneuverDistance;
  const icon = showEvent ? '!' : kindIcon(nextManeuver?.type);

  return (
    <View style={s.card}>
      <View style={[s.iconWrap, showEvent && s.iconWrapAlert]}>
        <Text style={[s.icon, showEvent && s.iconAlert]}>{icon}</Text>
      </View>
      <View style={s.content}>
        <Text style={s.label}>{title.toUpperCase()}</Text>
        <Text style={s.main} numberOfLines={2}>
          {main}
        </Text>
      </View>
      <View style={s.distanceWrap}>
        <Text style={s.distance}>{distance != null ? formatDistanceMeters(distance) : '--'}</Text>
        <Text style={s.distanceHint}>restants</Text>
      </View>
    </View>
  );
}

function makeStyles(scale: number) {
  return StyleSheet.create({
    card: {
      minHeight: 58 * scale,
      borderRadius: 16 * scale,
      backgroundColor: '#1A1A1A',
      borderWidth: 1,
      borderColor: '#2E2E2E',
      paddingHorizontal: 10 * scale,
      paddingVertical: 8 * scale,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10 * scale,
    },
    iconWrap: {
      width: 36 * scale,
      height: 36 * scale,
      borderRadius: 18 * scale,
      backgroundColor: 'rgba(250,126,2,0.16)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconWrapAlert: {
      backgroundColor: 'rgba(245,197,24,0.18)',
    },
    icon: {
      color: colors.orange,
      fontSize: 20 * scale,
      fontFamily: 'Outfit_700Bold',
      marginTop: -2 * scale,
    },
    iconAlert: {
      color: '#F5C518',
      fontSize: 16 * scale,
    },
    content: {
      flex: 1,
    },
    label: {
      color: '#A3A3A3',
      fontFamily: 'Outfit_600SemiBold',
      fontSize: 8.5 * scale,
      lineHeight: 11 * scale,
      letterSpacing: 0.6 * scale,
    },
    main: {
      color: colors.white,
      fontFamily: 'Outfit_600SemiBold',
      fontSize: 11.5 * scale,
      lineHeight: 15 * scale,
      marginTop: 2 * scale,
    },
    distanceWrap: {
      alignItems: 'flex-end',
      minWidth: 52 * scale,
    },
    distance: {
      color: colors.orange,
      fontFamily: 'Outfit_800ExtraBold',
      fontSize: 14 * scale,
      lineHeight: 18 * scale,
    },
    distanceHint: {
      color: '#8A8A8A',
      fontFamily: 'Outfit_400Regular',
      fontSize: 8.5 * scale,
      lineHeight: 11 * scale,
    },
  });
}
