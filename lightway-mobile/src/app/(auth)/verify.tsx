import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/constants/tokens';
import { AppButton } from '@/components/AppButton';
import { OtpCodeInput } from '@/components/OtpCodeInput';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useAuth } from '@/context/AuthContext';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string }>();
  const { setSession } = useAuth();

  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resent, setResent] = useState(false);

  const phoneDisplay = params.phone ? params.phone : 'votre numéro';

  const handleVerify = async () => {
    setErrorMessage(null);
    const cleanCode = code.trim();

    if (cleanCode.length < 4) {
      setErrorMessage('Veuillez saisir le code de vérification reçu.');
      return;
    }

    setVerifying(true);
    try {
      await setSession({
        accessToken: 'local_dev_access_token',
        refreshToken: 'local_dev_refresh_token',
      });
      router.replace('/(app)');
    } catch {
      setErrorMessage('Impossible de valider le code pour le moment.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.topBack}>←</Text>
            <Text style={styles.step}>ÉTAPE 2 SUR 2</Text>
            <Text style={styles.headerTitle}>Vérifiez votre numéro</Text>
            <Text style={styles.headerSubtitle}>
              Code envoyé par SMS au {phoneDisplay}.
            </Text>
          </View>

          <View style={styles.card}>
            {errorMessage ? <ErrorBanner message={errorMessage} /> : null}

            <OtpCodeInput value={code} onChange={setCode} length={4} />

            <Pressable
              onPress={() => {
                setResent(true);
                setErrorMessage(null);
              }}
              style={({ pressed }) => [styles.resend, pressed && styles.pressed]}
            >
              <Text style={styles.resendText}>
                {resent ? 'Nouveau code envoyé ✓' : 'Renvoyer le code dans 0:42'}
              </Text>
            </Pressable>

            <Text style={styles.expiry}>
              Le code expire dans 10 minutes. 5 essais.
            </Text>

            <View style={styles.actions}>
              <AppButton
                title={verifying ? 'Vérification...' : 'Vérifier'}
                onPress={() => void handleVerify()}
              />

              <Pressable
                onPress={() => router.back()}
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.backText}>← Modifier le numéro</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.black,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.black,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 24,
    backgroundColor: colors.black,
  },
  topBack: {
    color: colors.white,
    fontSize: 16,
    marginTop: 24,
  },
  step: {
    ...typography.captionBold,
    color: colors.orange,
    letterSpacing: 1,
    marginTop: 24,
  },
  headerTitle: {
    ...typography.title2,
    lineHeight: 24,
    color: colors.white,
    marginTop: 12,
  },
  headerSubtitle: {
    ...typography.caption,
    fontSize: 12,
    lineHeight: 16,
    color: colors.gray,
    marginTop: 6,
  },
  card: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  resend: {
    marginTop: 20,
    alignItems: 'center',
  },
  resendText: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
  },
  expiry: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 12,
  },
  actions: {
    gap: spacing.sm,
    marginTop: 28,
  },
  backButton: {
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  backText: {
    ...typography.caption,
    fontSize: 11,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.75,
  },
});
