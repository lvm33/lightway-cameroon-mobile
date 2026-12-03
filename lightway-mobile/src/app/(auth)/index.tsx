/**
 * Connexion — maquettes 11 (normal), 13 (erreur d'identifiants) et 14 (trop de tentatives).
 * Coordonnées reprises de gen_v2.screen_login et gen_v3.screen_login_error / _locked.
 */
import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { C, FW, MW, X0 } from '@/components/auth/design';
import { AuthFrame, DText, Span } from '@/components/auth/kit';
import { HEROS, Hero, LogoBadge } from '@/components/auth/graphics';
import {
  Cta,
  ErrorLine,
  Field,
  GoogleButton,
  Heading,
  LinkLine,
  LockBanner,
  OrDivider,
} from '@/components/auth/controls';
import { useAuth } from '@/context/AuthContext';
import { googleSignInSetupError, isGoogleSignInConfigured, useGoogleAuth } from '@/hooks/useGoogleAuth';
import { AuthApiError, login, loginWithGoogle, resendVerificationCode } from '@/services/authApi';
import { normalizeIdentifiant } from '@/utils/contact';

/** « 14 min 32 s » à partir d'un nombre de secondes. */
function formatDelay(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`;
}

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ identifiant?: string }>();
  const { setSession } = useAuth();
  const { request: googleRequest, promptAsync, getIdTokenFromResult } = useGoogleAuth();

  const [identifiant, setIdentifiant] = useState(typeof params.identifiant === 'string' ? params.identifiant : '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  // Verrouillage temporaire après trop d'échecs (réponse 429, en-tête Retry-After).
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (lockedUntil === null) return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= lockedUntil) setLockedUntil(null);
    }, 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const locked = lockedUntil !== null && lockedUntil > now;
  const remaining = locked ? Math.ceil((lockedUntil - now) / 1000) : 0;

  const handleSubmit = async () => {
    const id = normalizeIdentifiant(identifiant);
    if (!id || !password) {
      setError('Saisissez votre identifiant et votre mot de passe.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const tokens = await login(id, password);
      await setSession(tokens);
      router.replace('/(app)');
    } catch (e) {
      if (!(e instanceof AuthApiError)) {
        setError('Impossible de vous connecter pour le moment.');
      } else if (e.code === 'TROP_DE_TENTATIVES') {
        const t = Date.now();
        setNow(t);
        setLockedUntil(t + (e.retryAfter ?? 15 * 60) * 1000);
        setPassword('');
      } else if (e.code === 'COMPTE_NON_VERIFIE') {
        // Compte créé mais jamais vérifié : on renvoie un code et on ouvre sa saisie.
        await resendVerificationCode(id).catch(() => undefined);
        router.push({ pathname: '/(auth)/verify', params: { identifiant: id } });
      } else {
        setError(e.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    if (!isGoogleSignInConfigured) {
      setError(googleSignInSetupError());
      return;
    }
    if (!googleRequest) {
      setError('La connexion Google se prépare. Réessayez.');
      return;
    }
    setGoogleLoading(true);
    try {
      const result = await promptAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') return;
      const idToken = result.type === 'success' ? await getIdTokenFromResult(result) : null;
      if (!idToken) {
        setError('La connexion Google a échoué. Réessayez.');
        return;
      }
      await setSession(await loginWithGoogle(idToken));
      router.replace('/(app)');
    } catch (e) {
      setError(e instanceof AuthApiError ? e.message : 'La connexion Google a échoué. Réessayez.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const goForgot = () =>
    router.push({ pathname: '/(auth)/forgot-password', params: { identifiant: normalizeIdentifiant(identifiant) } });
  const goRegister = () => router.push('/(auth)/register');

  const header = (
    <>
      <Hero {...HEROS.connexion} />
      <LogoBadge cx={MW / 2} y={276} />
      <Heading y={372} title="Bon retour sur la route" subtitle="Connectez-vous pour continuer votre trajet." />
    </>
  );

  // ---------------------------------------------------------------- 14 : trop de tentatives
  if (locked) {
    return (
      <AuthFrame>
        {header}
        <LockBanner y={424} line2={`Réessayez dans ${formatDelay(remaining)}.`} />
        <Field
          y={500}
          icon="mail"
          hint="E-mail ou téléphone"
          value={identifiant}
          onChangeText={setIdentifiant}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Field y={562} icon="lock" hint="Mot de passe" value={password} onChangeText={setPassword} secure />
        <Cta y={630} label="Se connecter" onPress={() => undefined} disabled />
        <DText x={MW / 2} y={726} size={14} anchor="middle">
          <Span color={C.text2}>Mot de passe oublié ? </Span>
          <Span color={C.primary} weight={600} onPress={goForgot}>
            Le réinitialiser
          </Span>
        </DText>
      </AuthFrame>
    );
  }

  // ---------------------------------------------------------------- 13 : erreur, 11 : normal
  const hasError = error !== null;
  return (
    <AuthFrame>
      {header}
      <Field
        y={424}
        icon="mail"
        hint="E-mail ou téléphone"
        value={identifiant}
        onChangeText={(t) => {
          setIdentifiant(t);
          setError(null);
        }}
        error={hasError}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
      />
      <Field
        y={486}
        icon="lock"
        hint="Mot de passe"
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setError(null);
        }}
        error={hasError}
        secure
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={() => void handleSubmit()}
      />
      {hasError ? <ErrorLine y={562} text={error} /> : null}
      <DText x={X0 + FW - 4} y={hasError ? 590 : 562} size={13} weight={600} anchor="end" onPress={goForgot}>
        Mot de passe oublié ?
      </DText>
      <Cta y={hasError ? 606 : 580} label="Se connecter" onPress={() => void handleSubmit()} loading={submitting} />
      <OrDivider y={hasError ? 680 : 656} />
      <GoogleButton
        y={hasError ? 696 : 676}
        h={hasError ? 48 : 52}
        label="Continuer avec Google"
        onPress={() => void handleGoogle()}
        loading={googleLoading}
      />
      <LinkLine y={hasError ? 770 : 758} text="Pas encore de compte ? " link="S'inscrire" onPress={goRegister} />
    </AuthFrame>
  );
}
