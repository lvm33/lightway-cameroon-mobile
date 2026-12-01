import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthShell } from '../components/AuthShell';
import {
  Divider,
  ErrorText,
  Field,
  GoogleButton,
  LinkButton,
  PrimaryButton,
  SegmentedTabs,
} from '../components/ui';
import { signIn } from '../lib/auth';
import { colors, fonts } from '../lib/theme';

export default function LoginScreen() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const canSubmit = identifier.trim().length > 0 && password.length > 0;

  const onSubmit = async () => {
    setLoading(true);
    setError(false);
    const ok = await signIn(identifier, password);
    setLoading(false);
    if (ok) router.replace('/zones');
    else setError(true);
  };

  return (
    <AuthShell title="Bon retour sur la route" subtitle="Connectez-vous pour continuer votre trajet.">
      <SegmentedTabs value="login" onChange={() => router.replace('/register')} />

      <GoogleButton label="Continuer avec Google" />
      <Divider label="ou avec vos identifiants" />

      <Field
        label="E-mail ou téléphone"
        icon="mail"
        value={identifier}
        onChangeText={(t) => {
          setIdentifier(t);
          setError(false);
        }}
        placeholder="aicha.ndong@exemple.cm"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        error={error}
      />
      <Field
        label="Mot de passe"
        icon="lock"
        secure
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setError(false);
        }}
        placeholder="Votre mot de passe"
        autoCapitalize="none"
        error={error}
      />

      {error ? <ErrorText>Identifiant ou mot de passe incorrect.</ErrorText> : null}

      <View style={{ marginTop: 18, marginBottom: 14 }}>
        <LinkButton label="Mot de passe oublié ?" align="right" />
      </View>

      <PrimaryButton label="Se connecter" onPress={onSubmit} loading={loading} disabled={!canSubmit} />

      <View style={styles.guest}>
        <LinkButton label="Continuer sans compte" arrow onPress={() => router.replace('/zones')} />
        <Text style={styles.guestHint}>Carte, navigation et alertes restent accessibles.</Text>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  guest: { marginTop: 26, alignItems: 'center', gap: 6 },
  guestHint: { fontFamily: fonts.regular, fontSize: 12, color: colors.grey, textAlign: 'center' },
});
