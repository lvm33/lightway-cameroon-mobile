/**
 * Inscription — maquettes 12 (normal) et 15 (identifiant déjà utilisé, mot de passe faible).
 * Coordonnées reprises de gen_v2.screen_signup et gen_v3.screen_signup_error.
 */
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { C, MW } from '@/components/auth/design';
import { AuthFrame, MixedLine, Span } from '@/components/auth/kit';
import { HEROS, Hero, LogoBadge } from '@/components/auth/graphics';
import { Criteria, Cta, ErrorLine, Field, GoogleButton, Heading, LinkLine, passwordCriteria } from '@/components/auth/controls';
import { useAuth } from '@/context/AuthContext';
import { googleSignInSetupError, isGoogleSignInConfigured, useGoogleAuth } from '@/hooks/useGoogleAuth';
import { AuthApiError, loginWithGoogle, register } from '@/services/authApi';
import { isEmail, normalizeIdentifiant, splitFullName } from '@/utils/contact';

interface FormError {
  message: string;
  /** Lien « Se connecter » quand l'identifiant existe déjà. */
  withLoginLink?: boolean;
}

export default function RegisterScreen() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { request: googleRequest, promptAsync, getIdTokenFromResult } = useGoogleAuth();

  const [fullName, setFullName] = useState('');
  const [identifiant, setIdentifiant] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<FormError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const passwordOk = passwordCriteria(password).every((c) => c.ok);
  const canSubmit = splitFullName(fullName) !== null && identifiant.trim().length > 0 && passwordOk;

  const handleSubmit = async () => {
    const names = splitFullName(fullName);
    const id = normalizeIdentifiant(identifiant);
    if (!names) {
      setError({ message: 'Saisissez votre prénom et votre nom.' });
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await register({
        ...names,
        identifiant: id,
        motDePasse: password,
        // « En vous inscrivant, vous acceptez… » vaut acceptation des conditions.
        accepteConditions: true,
        // Demandé au premier usage de la carte, pas à l'inscription (cahier de conception).
        consentementLocalisation: false,
      });
      router.push({ pathname: '/(auth)/verify', params: { identifiant: id } });
    } catch (e) {
      if (e instanceof AuthApiError && e.code === 'IDENTIFIANT_EXISTANT') {
        setError({
          message: isEmail(id) ? 'Un compte existe déjà avec cet e-mail.' : 'Un compte existe déjà avec ce numéro.',
          withLoginLink: true,
        });
      } else {
        setError({ message: e instanceof AuthApiError ? e.message : "Impossible de créer le compte pour le moment." });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    if (!isGoogleSignInConfigured) {
      setError({ message: googleSignInSetupError() });
      return;
    }
    if (!googleRequest) return;
    setGoogleLoading(true);
    try {
      const result = await promptAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') return;
      const idToken = result.type === 'success' ? await getIdTokenFromResult(result) : null;
      if (!idToken) {
        setError({ message: "L'inscription avec Google a échoué. Réessayez." });
        return;
      }
      await setSession(await loginWithGoogle(idToken));
      router.replace('/(app)');
    } catch (e) {
      setError({ message: e instanceof AuthApiError ? e.message : "L'inscription avec Google a échoué. Réessayez." });
    } finally {
      setGoogleLoading(false);
    }
  };

  const goLogin = () => router.replace({ pathname: '/(auth)', params: { identifiant: normalizeIdentifiant(identifiant) } });

  // Avec une erreur, le formulaire descend de 24 px pour laisser la place au message (15).
  const e = error !== null;
  const d = e ? 24 : 0;
  const idIcon = isEmail(identifiant) ? 'mail' : 'phone';

  return (
    <AuthFrame>
      <Hero {...HEROS.inscription} />
      <LogoBadge cx={MW / 2} y={196} size={52} />
      <Heading y={288} title="Créez votre compte" subtitle="Signalez les dangers, aidez les autres conducteurs." />

      <Field
        y={340}
        icon="user"
        hint="Nom complet"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />
      <Field
        y={400}
        icon={idIcon}
        hint="E-mail ou téléphone"
        value={identifiant}
        onChangeText={(t) => {
          setIdentifiant(t);
          setError(null);
        }}
        error={e}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {e ? (
        <ErrorLine
          y={470}
          text={error.message}
          link={error.withLoginLink ? 'Se connecter' : undefined}
          onLink={goLogin}
        />
      ) : null}
      <Field
        y={460 + d}
        icon="lock"
        hint="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secure
        error={e && password.length > 0 && !passwordOk}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <Criteria y={e ? 544 : 518} password={password} />
      <Cta
        y={e ? 590 : 572}
        label="Créer mon compte"
        onPress={() => void handleSubmit()}
        disabled={!canSubmit}
        loading={submitting}
      />
      <GoogleButton
        y={e ? 656 : 640}
        h={e ? 48 : 52}
        label="S'inscrire avec Google"
        onPress={() => void handleGoogle()}
        loading={googleLoading}
      />
      <MixedLine y={e ? 726 : 716} size={12}>
        <Span color={C.grey}>En vous inscrivant, vous acceptez les </Span>
        <Span color={C.primary} weight={600}>
          Conditions
        </Span>
      </MixedLine>
      <MixedLine y={e ? 743 : 733} size={12}>
        <Span color={C.primary} weight={600}>
          d&apos;utilisation
        </Span>
        <Span color={C.grey}> et la </Span>
        <Span color={C.primary} weight={600}>
          Politique de confidentialité
        </Span>
        <Span color={C.grey}>.</Span>
      </MixedLine>
      <LinkLine y={e ? 772 : 766} text="Déjà un compte ? " link="Se connecter" onPress={goLogin} />
    </AuthFrame>
  );
}
