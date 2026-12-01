import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AuthShell } from '../components/AuthShell';
import { OtpInput } from '../components/OtpInput';
import { ErrorText, LinkButton, PrimaryButton } from '../components/ui';
import { isEmail, maskContact, resendCode, verifyCode } from '../lib/auth';
import { colors, fonts, radius } from '../lib/theme';

const CODE_LENGTH = 6;
const RESEND_DELAY = 42; // secondes

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function VerifyScreen() {
  const router = useRouter();
  const { contact = '' } = useLocalSearchParams<{ contact?: string }>();
  const byEmail = isEmail(contact);

  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_DELAY);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const onVerify = async () => {
    setLoading(true);
    setError(false);
    const ok = await verifyCode(code);
    setLoading(false);
    if (ok) router.replace('/zones');
    else setError(true);
  };

  const onResend = async () => {
    await resendCode(contact);
    setCode('');
    setError(false);
    setSeconds(RESEND_DELAY);
  };

  return (
    <AuthShell
      eyebrow="ÉTAPE 2 SUR 2"
      title={byEmail ? 'Vérifiez votre e-mail' : 'Vérifiez votre numéro'}
      subtitle={`Code envoyé ${byEmail ? 'à' : 'par SMS au'} ${maskContact(contact)}.`}
      onBack={() => router.back()}
    >
      <Text style={styles.label}>Code de vérification</Text>
      <OtpInput
        length={CODE_LENGTH}
        value={code}
        error={error}
        onChange={(v) => {
          setCode(v);
          setError(false);
        }}
      />

      {error ? <ErrorText>Code incorrect. Vérifiez-le et réessayez.</ErrorText> : null}

      <View style={styles.resend}>
        {seconds > 0 ? (
          <Text style={styles.resendText}>Renvoyer le code dans {formatTime(seconds)}</Text>
        ) : (
          <LinkButton label="Renvoyer le code" onPress={onResend} />
        )}
      </View>

      <View style={styles.info}>
        <Feather name="info" size={18} color={colors.info} />
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTitle}>Le code expire dans 10 minutes.</Text>
          <Text style={styles.infoSub}>5 essais au maximum.</Text>
        </View>
      </View>

      <View style={{ marginTop: 22 }}>
        <PrimaryButton label="Vérifier" onPress={onVerify} loading={loading} disabled={code.length < CODE_LENGTH} />
      </View>

      <View style={{ marginTop: 22 }}>
        <LinkButton label={byEmail ? "Modifier l'e-mail" : 'Modifier le numéro'} onPress={() => router.back()} />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fonts.regular, fontSize: 12, color: colors.dark, marginBottom: 10, marginTop: 4 },
  resend: { alignItems: 'center', marginTop: 18 },
  resendText: { fontFamily: fonts.regular, fontSize: 14, color: colors.dark },
  info: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.light,
    borderRadius: radius.md,
    padding: 14,
  },
  infoTitle: { fontFamily: fonts.medium, fontSize: 12, color: colors.black },
  infoSub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.grey, marginTop: 2 },
});
