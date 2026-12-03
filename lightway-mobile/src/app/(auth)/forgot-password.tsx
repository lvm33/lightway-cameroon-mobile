/**
 * Mot de passe oublié — maquette 16. Coordonnées reprises de gen_v3.screen_forgot.
 */
import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { C, MW } from '@/components/auth/design';
import { AuthFrame, MixedLine, Span } from '@/components/auth/kit';
import { HEROS, Hero, IconBadge } from '@/components/auth/graphics';
import { BackButton, Cta, ErrorLine, Field, LinkLine, StepHeading } from '@/components/auth/controls';
import { AuthApiError, requestPasswordReset } from '@/services/authApi';
import { isEmail, normalizeIdentifiant } from '@/utils/contact';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ identifiant?: string }>();

  const [identifiant, setIdentifiant] = useState(typeof params.identifiant === 'string' ? params.identifiant : '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const id = normalizeIdentifiant(identifiant);
    if (!id) return;
    setError(null);
    setSubmitting(true);
    try {
      // Réponse identique, que le compte existe ou non (A7).
      await requestPasswordReset(id);
      router.push({ pathname: '/(auth)/reset-password', params: { identifiant: id } });
    } catch (e) {
      setError(e instanceof AuthApiError ? e.message : "Impossible d'envoyer le code pour le moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFrame>
      <Hero {...HEROS.oubli} />
      <BackButton onPress={() => router.back()} />
      <IconBadge cx={MW / 2} y={268} name="key" />
      <StepHeading
        y={356}
        step="ÉTAPE 1 SUR 2"
        title="Mot de passe oublié ?"
        subtitle="Recevez un code pour en choisir un nouveau."
      />

      <Field
        y={460}
        icon={isEmail(identifiant) || identifiant === '' ? 'mail' : 'phone'}
        hint="E-mail ou téléphone"
        value={identifiant}
        onChangeText={(t) => {
          setIdentifiant(t);
          setError(null);
        }}
        error={error !== null}
        autoFocus
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="send"
        onSubmitEditing={() => void handleSubmit()}
      />
      {error ? (
        <ErrorLine y={540} text={error} />
      ) : (
        <>
          <MixedLine y={540} size={13}>
            <Span color={C.text2}>Si un compte correspond, un code vous sera</Span>
          </MixedLine>
          <MixedLine y={558} size={13}>
            <Span color={C.text2}>envoyé par e-mail ou par SMS.</Span>
          </MixedLine>
        </>
      )}
      <Cta
        y={590}
        label="Envoyer le code"
        onPress={() => void handleSubmit()}
        disabled={identifiant.trim() === ''}
        loading={submitting}
      />
      <LinkLine y={700} text="Vous vous en souvenez ? " link="Se connecter" onPress={() => router.back()} />
    </AuthFrame>
  );
}
