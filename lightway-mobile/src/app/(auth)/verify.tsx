import React, { useEffect, useState } from 'react';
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
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { AppButton } from '@/components/AppButton';
import { OtpCodeInput } from '@/components/OtpCodeInput';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useAuth } from '@/context/AuthContext';
import { AuthApiError, resendVerificationCode, verifyAccount } from '@/services/authApi';
import { isEmail, maskContact } from '@/utils/contact';

/** Le code envoyé fait 6 chiffres (A2 : valable 10 minutes, 5 essais). */
const CODE_LENGTH = 6;
/** Délai avant de pouvoir redemander un code, en secondes. */
const RESEND_DELAY = 42;

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ identifiant?: string }>();
  const { setSession } = useAuth();

  const contact = typeof params.identifiant === 'string' ? params.identifiant : '';
  const byEmail = isEmail(contact);
  const contactDisplay = contact ? maskContact(contact) : byEmail ? 'votre adresse' : 'votre numéro';

  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_DELAY);
  const [codeError, setCodeError] = useState(false);
  const [resending, setResending] = useState(false);

  // Compte à rebours avant de pouvoir renvoyer le code.
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const handleCodeChange = (value: string) => {
    setCode(value);
    setErrorMessage(null);
    setCodeError(false);
  };

  const handleVerify = async () => {
    setErrorMessage(null);
    if (code.length < CODE_LENGTH) {
      setErrorMessage('Veuillez saisir les 6 chiffres du code reçu.');
      return;
    }

    if (!contact) {
      setErrorMessage('Identifiant manquant. Recommencez l’inscription.');
      return;
    }

    setVerifying(true);
    try {
      const tokens = await verifyAccount(contact, code);
      await setSession(tokens);
      router.replace('/(app)');
    } catch (error) {
      if (error instanceof AuthApiError) {
        setErrorMessage(error.message);
        setCodeError(error.code === 'CODE_INVALIDE' || error.code === 'CODE_EXPIRE');
        // Code expiré ou essais épuisés : on peut en redemander un tout de suite.
        if (error.code === 'CODE_EXPIRE') setSeconds(0);
      } else {
        setErrorMessage('Impossible de valider le code pour le moment.');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!contact || resending) return;
    setResending(true);
    setErrorMessage(null);
    try {
      await resendVerificationCode(contact);
      setCode('');
      setCodeError(false);
      setSeconds(RESEND_DELAY);
    } catch (error) {
      setErrorMessage(
        error instanceof AuthApiError ? error.message : 'Impossible de renvoyer le code pour le moment.',
      );
    } finally {
      setResending(false);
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
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Retour"
              hitSlop={8}
              style={({ pressed }) => [styles.backCircle, pressed && styles.pressed]}
            >
              <Text style={styles.backArrow}>←</Text>
            </Pressable>
            <Text style={styles.step}>ÉTAPE 2 SUR 2</Text>
            <Text style={styles.headerTitle}>
              {byEmail ? 'Vérifiez votre e-mail' : 'Vérifiez votre numéro'}
            </Text>
            <Text style={styles.headerSubtitle}>
              Code envoyé {byEmail ? 'à' : 'par SMS au'} {contactDisplay}.
            </Text>
          </View>

          <View style={styles.card}>
            {errorMessage ? <ErrorBanner message={errorMessage} /> : null}

            <OtpCodeInput
              value={code}
              onChange={handleCodeChange}
              length={CODE_LENGTH}
              error={codeError}
            />

            <View style={styles.resend}>
              {seconds > 0 ? (
                <Text style={styles.resendText}>
                  Renvoyer le code dans{' '}
                  <Text style={styles.resendTime}>{formatTime(seconds)}</Text>
                </Text>
              ) : (
                <Pressable
                  onPress={() => void handleResend()}
                  disabled={resending}
                  accessibilityRole="button"
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <Text style={styles.resendLink}>Renvoyer le code</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.info}>
              <Text style={styles.infoTitle}>Le code expire dans 10 minutes.</Text>
              <Text style={styles.infoSub}>5 essais au maximum.</Text>
            </View>

            <View style={styles.actions}>
              <AppButton
                title="Vérifier"
                loading={verifying}
                disabled={code.length < CODE_LENGTH}
                onPress={() => void handleVerify()}
              />

              <Pressable
                onPress={() => router.back()}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.backText}>
                  {byEmail ? "← Modifier l'e-mail" : '← Modifier le numéro'}
                </Text>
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
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  backArrow: {
    color: colors.white,
    fontSize: 18,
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
  resendTime: {
    fontFamily: typography.button.fontFamily,
    color: colors.textPrimary,
  },
  resendLink: {
    ...typography.button,
    fontSize: 12,
    color: colors.orange,
  },
  info: {
    marginTop: 16,
    backgroundColor: colors.surfaceLight,
    borderRadius: radius.md,
    padding: 14,
  },
  infoTitle: {
    ...typography.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textPrimary,
  },
  infoSub: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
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
