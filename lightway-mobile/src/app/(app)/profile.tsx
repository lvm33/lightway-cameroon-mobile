import React from 'react';
import { useRouter } from 'expo-router';

import { SimpleScreen } from '@/components/SimpleScreen';

export default function ProfileScreen() {
  const router = useRouter();

  return (
    <SimpleScreen
      title="Profil"
      subtitle="Votre profil sera disponible prochainement."
      onReturnToZones={() => router.replace('/(app)/coming-soon')}
    />
  );
}
