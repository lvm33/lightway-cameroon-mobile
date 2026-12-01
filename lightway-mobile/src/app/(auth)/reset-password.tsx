import React, { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AuthFlowScreen } from '@/components/AuthFlowScreen';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FormField } from '@/components/FormField';
import { OtpCodeInput } from '@/components/OtpCodeInput';
import { colors } from '@/constants/tokens';
import {
  AuthApiError,
  requestPasswordReset,
  resetPassword,
} from '@/services/authApi';

function validatePassword(password: string): string | null {
  if (password.length < 10) {
    return 'Le mot de passe doit contenir au moins 10 caractères.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Le mot de passe doit contenir au moins une lettre majuscule.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Le mot de passe doit contenir au moins une lettre minuscule.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Le mot de passe doit contenir au moins un chiffre.';
  }
  return null;
}

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ identifiant?: string }>();
  const identifiant =
    typeof params.identifiant === 'string' ? params.identifiant.trim() : '';

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async () => {
    setErrorMessage(null);
    setInfoMessage(null);

    if (!identifiant) {
      setErrorMessage('Votre identifiant est manquant. Recommencez la demande.');
      return;
    }

    if (code.length !== 6) {
      setErrorMessage('Veuillez saisir le code à 6 chiffres reçu.');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setErrorMessage(passwordError);
      return;
    }

    if (password !== confirmation) {
      setErrorMessage('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({
        identifiant,
        code,
        nouveauMotDePasse: password,
      });
      router.replace({ pathname: '/(auth)', params: { passwordReset: '1' } });
    } catch (error) {
      setErrorMessage(
        error instanceof AuthApiError
          ? error.message
          : 'Impossible de réinitialiser le mot de passe pour le moment.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!identifiant) {
      router.back();
      return;
    }

    setErrorMessage(null);
    setInfoMessage(null);
    setResending(true);
    try {
      await requestPasswordReset(identifiant);
      setCode('');
      setInfoMessage('Un nouveau code a été envoyé.');
    } catch (error) {
      setErrorMessage(
        error instanceof AuthApiError
          ? error.message
          : 'Impossible de renvoyer le code pour le moment.',
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthFlowScreen
      title="Nouveau mot de passe"
      subtitle={identifiant ? `Code envoyé à ${identifiant}` : 'Code de réinitialisation'}
      onBack={() => router.back()}
    >
      {(scale) => {
        const styles = createStyles(scale);
        return (
          <View style={styles.content}>
            {errorMessage ? <ErrorBanner message={errorMessage} scale={scale} /> : null}
            {infoMessage ? (
              <Text style={[styles.info, { fontSize: 10 * scale }]}>{infoMessage}</Text>
            ) : null}

            <OtpCodeInput value={code} onChange={setCode} length={6} />

            <Text style={[styles.expiry, { fontSize: 10 * scale }]}>
              Le code expire dans 10 minutes. 5 essais maximum.
            </Text>

            <View style={[styles.fieldSlot, { marginTop: 18 * scale }]}>
              <FormField
                label="Nouveau mot de passe"
                placeholder="Nouveau mot de passe"
                value={password}
                onChangeText={setPassword}
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                scale={scale}
                leftIcon={
                  <Image
                    source={require('@/assets/images/icons/lock.svg')}
                    style={styles.fieldIcon}
                    contentFit="contain"
                  />
                }
              />
            </View>

            <View style={[styles.fieldSlot, { marginTop: 14 * scale }]}>
              <FormField
                label="Confirmer le mot de passe"
                placeholder="Confirmer le mot de passe"
                value={confirmation}
                onChangeText={setConfirmation}
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                scale={scale}
                leftIcon={
                  <Image
                    source={require('@/assets/images/icons/lock.svg')}
                    style={styles.fieldIcon}
                    contentFit="contain"
                  />
                }
              />
            </View>

            <Text style={[styles.rule, { fontSize: 9.8 * scale, lineHeight: 14 * scale }]}>
              10 caractères minimum, une majuscule, une minuscule et un chiffre.
              Toutes vos sessions seront déconnectées.
            </Text>

            <AppButton
              title="Réinitialiser le mot de passe"
              onPress={() => void handleSubmit()}
              loading={submitting}
              scale={scale}
              style={[
                styles.cta,
                {
                  marginTop: 20 * scale,
                  width: 266 * scale,
                  height: 47 * scale,
                  borderRadius: 24 * scale,
                },
              ]}
            />

            <Pressable
              onPress={() => void handleResend()}
              disabled={resending || submitting}
              accessibilityRole="button"
              style={({ pressed }) => [styles.resend, pressed && styles.pressed]}
            >
              <Text style={[styles.linkText, { fontSize: 11 * scale }]}>
                {resending ? 'Envoi en cours…' : 'Renvoyer le code'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.back()}
              accessibilityRole="link"
              style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}
            >
              <Text style={[styles.linkText, { fontSize: 11 * scale }]}>
                ← Retour à la connexion
              </Text>
            </Pressable>
          </View>
        );
      }}
    </AuthFlowScreen>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    content: {
      width: '100%',
      paddingBottom: 24 * scale,
    },
    info: {
      fontFamily: 'Outfit_500Medium',
      color: colors.success,
      marginBottom: 10 * scale,
    },
    expiry: {
      fontFamily: 'Outfit_400Regular',
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: 12 * scale,
    },
    fieldSlot: {
      width: '100%',
    },
    fieldIcon: {
      width: 20 * scale,
      height: 20 * scale,
    },
    rule: {
      fontFamily: 'Outfit_400Regular',
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: 12 * scale,
    },
    cta: {
      alignSelf: 'center',
    },
    resend: {
      alignSelf: 'center',
      marginTop: 14 * scale,
      paddingVertical: 6 * scale,
    },
    backLink: {
      alignSelf: 'center',
      paddingVertical: 6 * scale,
    },
    linkText: {
      fontFamily: 'Outfit_600SemiBold',
      color: colors.textSecondary,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
