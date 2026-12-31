import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { colors, spacing, typography } from '@/constants/tokens';

import { IDS_SCENARIOS, type IdScenario, SCENARIOS } from '../simulation/scenarios';

const VITESSES = [1, 5, 20];

/** Outil de développement : rejoue un trajet simulé dans l'écran de conduite (US-COND-01). */
export function VueSimulateur({
  onDemarrer,
  onGpsReel,
}: {
  onDemarrer: (scenario: IdScenario, vitesse: number) => void;
  /** Navigation avec le vrai GPS et le vrai serveur, vers Douala. */
  onGpsReel: () => void;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const [scenario, setScenario] = useState<IdScenario>('navigation');
  const [vitesse, setVitesse] = useState(1);
  return (
    <ScrollView
      style={styles.fond}
      contentContainerStyle={[
        styles.contenu,
        { paddingTop: top + spacing.lg, paddingBottom: bottom + spacing.lg },
      ]}
    >
      <Text style={styles.titre}>Simulateur GPS</Text>
      <Text style={styles.note}>
        Outil de développement. Trajet et points de prévention fictifs.
      </Text>
      {IDS_SCENARIOS.map((id) => (
        <AppButton
          key={id}
          title={SCENARIOS[id].titre}
          variant={id === scenario ? 'primary' : 'darkSurface'}
          onPress={() => setScenario(id)}
        />
      ))}
      <View style={styles.vitesses}>
        {VITESSES.map((v) => (
          <AppButton
            key={v}
            title={`× ${v}`}
            variant={v === vitesse ? 'primary' : 'darkSurface'}
            style={styles.vitesse}
            onPress={() => setVitesse(v)}
          />
        ))}
      </View>
      <AppButton title="Démarrer" variant="secondary" onPress={() => onDemarrer(scenario, vitesse)} />
      <AppButton title="Naviguer avec le vrai GPS" variant="darkSurface" onPress={onGpsReel} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: colors.black },
  contenu: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  titre: { ...typography.title1, color: colors.white },
  note: { ...typography.body, color: colors.placeholder, marginBottom: spacing.sm },
  vitesses: { flexDirection: 'row', gap: spacing.sm },
  vitesse: { flex: 1 },
});
