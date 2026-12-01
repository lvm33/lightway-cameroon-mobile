import React, { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { AuthFlowScreen } from '@/components/AuthFlowScreen';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FormField } from '@/components/FormField';
import { colors } from '@/constants/tokens';
import { AuthApiError, requestPasswordReset } from '@/services/authApi';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ identifiant?: string }>();

  const [identifiant, setIdentifiant] = useState(
    typeof params.identifiant === 'string' ? params.identifiant : '',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setErrorMessage(null);
    const trimmed = identifiant.trim();

    if (!trimmed) {
      setErrorMessage('Veuillez saisir votre e-mail ou votre numéro de téléphone.');
      return;
    }

    setSubmitting(true);
    try {
      await requestPasswordReset(trimmed);
      router.push({
        pathname: '/(auth)/reset-password',
        params: { identifiant: trimmed },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof AuthApiError
          ? error.message
          : 'Impossible d’envoyer le code pour le moment.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFlowScreen
      title="Mot de passe oublié ?"
      subtitle="Réinitialisation sécurisée en deux étapes."
      onBack={() => router.back()}
    >
      {(scale) => {
        const styles = createStyles(scale);
        return (
          <View style={styles.content}>
            <Text style={[styles.intro, { fontSize: 11.5 * scale, lineHeight: 17 * scale }]}>
              Saisissez votre e-mail ou votre numéro de téléphone. Nous enverrons un
              code à 6 chiffres à l’adresse associée à votre compte.
            </Text>

            <View style={[styles.fieldSlot, { marginTop: 20 * scale }]}>
              <FormField
                label="E-mail ou téléphone"
                placeholder="aicha.ndong@exemple.cm"
                value={identifiant}
                onChangeText={setIdentifiant}
                autoCapitalize="none"
                autoCorrect={false}
                scale={scale}
                leftIcon={
                  <Image
                    source={require('@/assets/images/icons/mail.svg')}
                    style={styles.fieldIcon}
                    contentFit="contain"
                  />
                }
              />
            </View>

            {errorMessage ? (
              <View style={[styles.errorSlot, { marginTop: 12 * scale }]}>
                <ErrorBanner message={errorMessage} scale={scale} />
              </View>
            ) : null}

            <AppButton
              title="Envoyer le code"
              onPress={() => void handleSubmit()}
              loading={submitting}
              scale={scale}
              style={[
                styles.cta,
                {
                  marginTop: 26 * scale,
                  width: 266 * scale,
                  height: 47 * scale,
                  borderRadius: 24 * scale,
                },
              ]}
            />

            <Text style={[styles.note, { fontSize: 10 * scale, lineHeight: 15 * scale }]}>
              Le code est valable 10 minutes. 5 essais sont autorisés. Pour votre
              sécurité, la réponse est identique même si le compte n’existe pas.
            </Text>

            <Pressable
              onPress={() => router.back()}
              accessibilityRole="link"
              style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}
            >
              <Text style={[styles.backLinkText, { fontSize: 11 * scale }]}>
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
    },
    intro: {
      fontFamily: 'Outfit_400Regular',
      color: colors.textSecondary,
    },
    fieldSlot: {
      width: '100%',
    },
    fieldIcon: {
      width: 20 * scale,
      height: 20 * scale,
    },
    errorSlot: {
      width: '100%',
    },
    cta: {
      alignSelf: 'center',
    },
    note: {
      fontFamily: 'Outfit_400Regular',
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: 18 * scale,
    },
    backLink: {
      alignSelf: 'center',
      marginTop: 14 * scale,
      paddingVertical: 6 * scale,
    },
    backLinkText: {
      fontFamily: 'Outfit_600SemiBold',
      color: colors.textSecondary,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
