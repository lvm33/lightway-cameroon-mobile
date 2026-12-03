/**
 * Vérification du numéro ou de l'e-mail — maquettes 20 (saisie) et 21 (code expiré).
 * Coordonnées reprises de gen_v4._verify.
 */
import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { C } from '@/components/auth/design';
import { AuthFrame, MixedLine, Span } from '@/components/auth/kit';
import { HEROS, Hero, IconBadge } from '@/components/auth/graphics';
import { BackButton, Cta, ErrorLine, InfoBox, LinkLine, OtpInput, StepHeading } from '@/components/auth/controls';
import { useAuth } from '@/context/AuthContext';
import { AuthApiError, resendVerificationCode, verifyAccount } from '@/services/authApi';
import { isEmail, maskContact } from '@/utils/contact';

/** Délai avant de pouvoir redemander un code, en secondes. */
const RESEND_DELAY = 42;

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type CodeError = { message: string; expired: boolean };

export default function VerifyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ identifiant?: string }>();
  const { setSession } = useAuth();

  const contact = typeof params.identifiant === 'string' ? params.identifiant : '';
  const byEmail = isEmail(contact);

  const [code, setCode] = useState('');
  const [error, setError] = useState<CodeError | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_DELAY);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const handleVerify = async () => {
    if (code.length < 6 || !contact) return;
    setVerifying(true);
    try {
      await setSession(await verifyAccount(contact, code));
      router.replace('/(app)');
    } catch (e) {
      setError({
        message: e instanceof AuthApiError ? e.message : 'Impossible de valider le code pour le moment.',
        expired: e instanceof AuthApiError && e.code === 'CODE_EXPIRE',
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!contact || resending) return;
    setResending(true);
    try {
      await resendVerificationCode(contact);
      setCode('');
      setError(null);
      setSeconds(RESEND_DELAY);
    } catch (e) {
      setError({
        message: e instanceof AuthApiError ? e.message : 'Impossible de renvoyer le code pour le moment.',
        expired: false,
      });
    } finally {
      setResending(false);
    }
  };

  const expired = error?.expired === true;

  return (
    <AuthFrame>
      <Hero {...HEROS.verification} />
      <BackButton onPress={() => router.back()} />
      <IconBadge cx={180} y={196} name={byEmail ? 'mail' : 'phone'} />
      <StepHeading
        y={284}
        step="ÉTAPE 2 SUR 2"
        title={byEmail ? 'Vérifiez votre e-mail' : 'Vérifiez votre numéro'}
        subtitle={`Code envoyé ${byEmail ? 'à' : 'par SMS au'} ${contact ? maskContact(contact) : 'votre identifiant'}.`}
      />

      <OtpInput
        y={372}
        value={code}
        onChange={(v) => {
          setCode(v);
          if (!expired) setError(null);
        }}
        error={error !== null}
        autoFocus
      />

      {error ? (
        <ErrorLine y={450} text={error.message} />
      ) : seconds > 0 ? (
        <MixedLine y={456} size={13}>
          <Span color={C.text2}>Renvoyer le code dans </Span>
          <Span color={C.white} weight={600}>
            {formatTime(seconds)}
          </Span>
        </MixedLine>
      ) : (
        <LinkLine y={456} size={13} text="Vous n'avez rien reçu ? " link="Renvoyer le code" onPress={() => void handleResend()} />
      )}

      {expired ? (
        <>
          <InfoBox
            y={480}
            icon="alert-triangle"
            color={C.warning}
            line1="Demandez un nouveau code."
            line2="Il remplacera le précédent, valable 10 minutes."
          />
          <Cta y={566} label="Renvoyer le code" onPress={() => void handleResend()} loading={resending} />
        </>
      ) : (
        <>
          <InfoBox y={480} line1="Le code expire dans 10 minutes." line2="5 essais au maximum." />
          <Cta y={566} label="Vérifier" onPress={() => void handleVerify()} disabled={code.length < 6} loading={verifying} />
        </>
      )}

      <LinkLine
        y={670}
        text={byEmail ? "Ce n'est pas votre e-mail ? " : "Ce n'est pas votre numéro ? "}
        link="Le modifier"
        onPress={() => router.back()}
      />
    </AuthFrame>
  );
}
