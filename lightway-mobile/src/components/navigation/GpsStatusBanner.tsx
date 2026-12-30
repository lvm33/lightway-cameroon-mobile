import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useDesignScale } from '@/hooks/useDesignScale';
import type { GpsStatus } from '@/types/navigation';

interface Props {
  status: GpsStatus;
  message?: string | null;
  isSimulating?: boolean;
}

export function GpsStatusBanner({ status, message, isSimulating }: Props) {
  const scale = useDesignScale();
  const s = React.useMemo(() => makeStyles(scale), [scale]);

  if (status === 'ready' && !message && !isSimulating) return null;

  const tone =
    status === 'lost' || status === 'denied'
      ? { bg: '#3A1A12', border: '#7A2E1D', dot: '#E74C3C', label: 'GPS perdu' }
      : status === 'degraded' || status === 'searching'
        ? { bg: '#33280F', border: '#6A5215', dot: '#F5C518', label: 'GPS dégradé' }
        : { bg: '#132418', border: '#1F5A34', dot: '#2FB36B', label: isSimulating ? 'Simulation' : 'GPS actif' };

  const text =
    message ??
    (status === 'searching'
      ? 'Recherche du signal GPS…'
      : status === 'denied'
        ? 'Localisation refusée.'
        : status === 'lost'
          ? 'Signal perdu. Navigation dégradée avec le dernier cap connu.'
          : 'Position suivie en temps réel.');

  return (
    <View style={[s.banner, { backgroundColor: tone.bg, borderColor: tone.border }]}>
      <View style={[s.dot, { backgroundColor: tone.dot }]} />
      <View style={s.body}>
        <Text style={s.label}>{tone.label}</Text>
        <Text style={s.text} numberOfLines={2}>
          {text}
        </Text>
      </View>
    </View>
  );
}

function makeStyles(scale: number) {
  return StyleSheet.create({
    banner: {
      borderWidth: 1,
      borderRadius: 12 * scale,
      paddingHorizontal: 10 * scale,
      paddingVertical: 8 * scale,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8 * scale,
    },
    dot: {
      width: 8 * scale,
      height: 8 * scale,
      borderRadius: 4 * scale,
      marginTop: 4 * scale,
    },
    body: { flex: 1 },
    label: {
      color: '#FFFFFF',
      fontFamily: 'Outfit_700Bold',
      fontSize: 10.5 * scale,
      lineHeight: 14 * scale,
    },
    text: {
      color: '#D6D6D6',
      fontFamily: 'Outfit_400Regular',
      fontSize: 9.5 * scale,
      lineHeight: 13 * scale,
      marginTop: 1 * scale,
    },
  });
}
