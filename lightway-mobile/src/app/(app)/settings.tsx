import React from 'react';
import { useRouter } from 'expo-router';

import { SimpleScreen } from '@/components/SimpleScreen';

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <SimpleScreen
      title="Réglages"
      subtitle="Vos préférences seront disponibles prochainement."
      onReturnToZones={() => router.replace('/(app)/coming-soon')}
    />
  );
}
