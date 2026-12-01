import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, fonts, radius } from '../lib/theme';
import { GoogleIcon } from './GoogleIcon';

type IconName = React.ComponentProps<typeof Feather>['name'];

/* ───────── Onglets Connexion / Inscription ───────── */
export function SegmentedTabs({
  value,
  onChange,
}: {
  value: 'login' | 'register';
  onChange: (v: 'login' | 'register') => void;
}) {
  const items: { key: 'login' | 'register'; label: string }[] = [
    { key: 'login', label: 'Connexion' },
    { key: 'register', label: 'Inscription' },
  ];
  return (
    <View style={s.tabs} accessibilityRole="tablist">
      {items.map((it) => {
        const active = it.key === value;
        return (
          <Pressable
            key={it.key}
            onPress={() => !active && onChange(it.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[s.tab, active && s.tabActive]}
          >
            <Text style={[s.tabText, active && s.tabTextActive]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ───────── Bouton Google ───────── */
export function GoogleButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.google, pressed && { opacity: 0.7 }]}>
      <GoogleIcon />
      <Text style={s.googleText}>{label}</Text>
    </Pressable>
  );
}

/* ───────── Séparateur avec texte ───────── */
export function Divider({ label }: { label: string }) {
  return (
    <View style={s.divider}>
      <View style={s.line} />
      <Text style={s.dividerText}>{label}</Text>
      <View style={s.line} />
    </View>
  );
}

/* ───────── Champ de saisie ───────── */
type FieldProps = TextInputProps & {
  label: string;
  icon: IconName;
  error?: boolean;
  secure?: boolean;
};

export function Field({ label, icon, error, secure, style, ...rest }: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={s.label}>{label}</Text>
      <View style={[s.field, focused && s.fieldFocus, error && s.fieldError]}>
        <Feather name={icon} size={19} color={error ? colors.error : colors.dark} />
        <TextInput
          {...rest}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.grey}
          style={[s.input, style]}
        />
        {secure ? (
          <Pressable
            hitSlop={10}
            onPress={() => setHidden((h) => !h)}
            accessibilityLabel={hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}
          >
            <Feather name={hidden ? 'eye' : 'eye-off'} size={19} color={colors.dark} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/* ───────── Message d'erreur ───────── */
export function ErrorText({ children }: { children: string }) {
  return (
    <View style={s.errorRow} accessibilityLiveRegion="polite">
      <Feather name="alert-circle" size={14} color={colors.error} />
      <Text style={s.errorText}>{children}</Text>
    </View>
  );
}

/* ───────── Boutons ───────── */
export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  variant = 'orange',
  icon,
}: {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'orange' | 'dark';
  icon?: IconName;
}) {
  const isDark = variant === 'dark';
  const fg = isDark ? colors.white : colors.black;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.btn,
        isDark ? s.btnDark : s.btnOrange,
        (disabled || loading) && { opacity: 0.55 },
        pressed && { transform: [{ scale: 0.985 }] },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={18} color={fg} style={{ marginRight: 10 }} /> : null}
          <Text style={[s.btnText, { color: fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function LinkButton({
  label,
  onPress,
  align = 'center',
  arrow,
}: {
  label: string;
  onPress?: () => void;
  align?: 'center' | 'right';
  arrow?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={{ alignSelf: align === 'right' ? 'flex-end' : 'center', flexDirection: 'row', alignItems: 'center' }}
    >
      <Text style={s.link}>{label}</Text>
      {arrow ? <Feather name="arrow-right" size={16} color={colors.black} style={{ marginLeft: 6 }} /> : null}
    </Pressable>
  );
}

/* ───────── Règles du mot de passe ───────── */
export function passwordRules(pw: string) {
  return [
    { label: '10 caractères', ok: pw.length >= 10 },
    { label: 'Une majuscule', ok: /[A-Z]/.test(pw) },
    { label: 'Une minuscule', ok: /[a-z]/.test(pw) },
    { label: 'Un chiffre', ok: /\d/.test(pw) },
  ];
}

export function PasswordRules({ password }: { password: string }) {
  const rules = passwordRules(password);
  return (
    <View style={s.rules}>
      {rules.map((r) => (
        <View key={r.label} style={s.rule}>
          {r.ok ? (
            <View style={s.ruleOk}>
              <Feather name="check" size={11} color={colors.white} />
            </View>
          ) : (
            <View style={s.ruleKo} />
          )}
          <Text style={[s.ruleText, !r.ok && { color: colors.grey }]}>{r.label}</Text>
        </View>
      ))}
    </View>
  );
}

/* ───────── Case à cocher ───────── */
export function Checkbox({
  checked,
  onToggle,
  children,
}: {
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable onPress={onToggle} accessibilityRole="checkbox" accessibilityState={{ checked }} style={s.checkRow}>
      <View style={[s.check, checked && s.checkOn]}>
        {checked ? <Feather name="check" size={14} color={colors.white} /> : null}
      </View>
      <Text style={s.checkText}>{children}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: colors.light, borderRadius: radius.lg, padding: 4 },
  tab: { flex: 1, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: colors.black },
  tabText: { fontFamily: fonts.medium, fontSize: 14, color: colors.grey },
  tabTextActive: { color: colors.white, fontFamily: fonts.semibold },

  google: {
    marginTop: 16,
    height: 54,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#D9D9D9',
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  googleText: { fontFamily: fonts.medium, fontSize: 15, color: colors.black },

  divider: { flexDirection: 'row', alignItems: 'center', marginTop: 18, gap: 10 },
  line: { flex: 1, height: 1, backgroundColor: '#E5E5E5' },
  dividerText: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.grey },

  label: { fontFamily: fonts.regular, fontSize: 12, color: colors.dark, marginBottom: 6 },
  field: {
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.light,
    borderWidth: 2,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 12,
  },
  fieldFocus: { backgroundColor: colors.white, borderColor: colors.black },
  fieldError: { backgroundColor: colors.white, borderColor: colors.error },
  input: { flex: 1, height: '100%', fontFamily: fonts.regular, fontSize: 15, color: colors.black },

  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  errorText: { fontFamily: fonts.regular, fontSize: 12, color: colors.error },

  btn: {
    height: 56,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOrange: { backgroundColor: colors.orange },
  btnDark: { backgroundColor: colors.dark },
  btnText: { fontFamily: fonts.semibold, fontSize: 16 },
  link: { fontFamily: fonts.medium, fontSize: 14, color: colors.black },

  rules: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14, rowGap: 10 },
  rule: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruleOk: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleKo: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: '#D9D9D9' },
  ruleText: { fontFamily: fonts.regular, fontSize: 12, color: colors.dark },

  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 18, marginBottom: 20 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#D9D9D9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  checkText: { flex: 1, fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.dark },
});
