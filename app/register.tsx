import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { AuthShell } from '../components/AuthShell';
import {
  Checkbox,
  Divider,
  Field,
  GoogleButton,
  PasswordRules,
  PrimaryButton,
  SegmentedTabs,
  passwordRules,
} from '../components/ui';
import { signUp } from '../lib/auth';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordOk = passwordRules(password).every((r) => r.ok);
  const canSubmit = name.trim().length > 1 && contact.trim().length > 4 && passwordOk && accepted;

  const onSubmit = async () => {
    setLoading(true);
    const ok = await signUp({ name, contact, password });
    setLoading(false);
    if (ok) router.push({ pathname: '/verify', params: { contact: contact.trim() } });
  };

  return (
    <AuthShell title="Créez votre compte" subtitle="Signalez les dangers, aidez les autres conducteurs.">
      <SegmentedTabs value="register" onChange={() => router.replace('/login')} />

      <GoogleButton label="S'inscrire avec Google" />
      <Divider label="ou avec un e-mail ou un téléphone" />

      <Field
        label="Nom complet"
        icon="user"
        value={name}
        onChangeText={setName}
        placeholder="Aïcha Ndong"
        autoCapitalize="words"
      />
      <Field
        label="E-mail ou téléphone"
        icon="smartphone"
        value={contact}
        onChangeText={setContact}
        placeholder="+237 6XX XX XX XX"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />
      <Field
        label="Mot de passe"
        icon="lock"
        secure
        value={password}
        onChangeText={setPassword}
        placeholder="Créez un mot de passe"
        autoCapitalize="none"
      />

      <PasswordRules password={password} />

      <Checkbox checked={accepted} onToggle={() => setAccepted((a) => !a)}>
        J'accepte les conditions d'utilisation et la politique de confidentialité.
      </Checkbox>

      <PrimaryButton label="Créer mon compte" onPress={onSubmit} loading={loading} disabled={!canSubmit} />
    </AuthShell>
  );
}
