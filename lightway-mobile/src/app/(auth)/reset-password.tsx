/**
 * Réinitialisation — maquettes 17 (saisie) et 18 (erreurs). Coordonnées reprises de gen_v3._reset.
 */
import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { C, X0 } from '@/components/auth/design';
import { AuthFrame, DText } from '@/components/auth/kit';
import { HEROS, Hero, Icon } from '@/components/auth/graphics';
import {
  BackButton,
  Criteria,
  Cta,
  ErrorLine,
  Field,
  LinkLine,
  OtpInput,
  passwordCriteria,
  StepHeading,
} from '@/components/auth/controls';
import { AuthApiError, requestPasswordReset, resetPassword } from '@/services/authApi';
import { maskContact } from '@/utils/contact';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ identifiant?: string }>();
  const identifiant = typeof params.identifiant === 'string' ? params.identifiant : '';

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  // Erreur renvoyée par le serveur sur le code (CODE_INVALIDE, CODE_EXPIRE…).
  const [codeError, setCodeError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const passwordOk = passwordCriteria(password).every((c) => c.ok);
  const mismatch = confirmation.length > 0 && confirmation !== password;
  const canSubmit = code.length === 6 && passwordOk && confirmation === password;
  const showPasswordError = passwordError || (password.length > 0 && !passwordOk && confirmation.length > 0);

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await resetPassword({ identifiant, code, nouveauMotDePasse: password });
      router.replace('/(auth)/reset-done');
    } catch (e) {
      if (e instanceof AuthApiError && e.code === 'MOT_DE_PASSE_FAIBLE') {
        setPasswordError(true);
      } else {
        setCodeError(e instanceof AuthApiError ? e.message : 'Impossible de réinitialiser le mot de passe pour le moment.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!identifiant || resending) return;
    setResending(true);
    try {
      await requestPasswordReset(identifiant);
      setCode('');
      setCodeError(null);
    } catch (e) {
      setCodeError(e instanceof AuthApiError ? e.message : 'Impossible de renvoyer le code pour le moment.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthFrame>
      <Hero {...HEROS.reinitialisation} />
      <BackButton onPress={() => router.back()} />
      <StepHeading
        y={196}
        step="ÉTAPE 2 SUR 2"
        title="Nouveau mot de passe"
        subtitle={`Code envoyé à ${identifiant ? maskContact(identifiant) : 'votre identifiant'}.`}
      />

      <OtpInput
        y={300}
        h={52}
        value={code}
        onChange={(v) => {
          setCode(v);
          setCodeError(null);
        }}
        error={codeError !== null}
        autoFocus
      />
      {codeError ? (
        <ErrorLine y={374} text={codeError} />
      ) : (
        <LinkLine y={374} size={13} text="Vous n'avez rien reçu ? " link="Renvoyer le code" onPress={() => void handleResend()} />
      )}

      <Field
        y={396}
        icon="lock"
        hint="Nouveau mot de passe"
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setPasswordError(false);
        }}
        secure
        error={showPasswordError}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <Criteria y={458} password={password} />
      <Field
        y={508}
        icon="lock"
        hint="Confirmer le mot de passe"
        value={confirmation}
        onChangeText={setConfirmation}
        secure
        error={mismatch}
        autoComplete="new-password"
        textContentType="newPassword"
      />

      {mismatch ? (
        <ErrorLine y={586} text="Les mots de passe ne correspondent pas." />
      ) : (
        <>
          <Icon name="log-out" x={X0 + 8} y={584} size={18} color={C.primary} />
          <DText x={X0 + 34} y={598} size={12} color={C.text2}>
            Vous serez déconnecté de tous vos appareils.
          </DText>
        </>
      )}

      <Cta
        y={626}
        label="Réinitialiser le mot de passe"
        onPress={() => void handleSubmit()}
        disabled={!canSubmit}
        loading={submitting}
      />
    </AuthFrame>
  );
}
