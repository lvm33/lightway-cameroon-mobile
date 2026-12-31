import React from 'react';
import { useRouter } from 'expo-router';

import { SimpleScreen } from '@/components/SimpleScreen';
import { useThemeConduite } from '@/features/conduite/vue-modeles/use-theme-conduite';

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, basculer } = useThemeConduite();

  return (
    <SimpleScreen
      title="Réglages"
      subtitle="D’autres préférences seront disponibles prochainement."
      onReturnToZones={() => router.replace('/(app)/coming-soon')}
      action={{
        title: theme === 'nuit' ? 'Carte de nuit · passer en jour' : 'Carte de jour · passer en nuit',
        onPress: basculer,
      }}
    />
  );
}
