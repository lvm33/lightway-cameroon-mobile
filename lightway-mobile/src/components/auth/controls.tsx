/** Champs, boutons et blocs des écrans d'authentification, aux cotes des maquettes. */
import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { C, FONT, FW, LINE, MW, X0 } from './design';
import { DRect, DText, Span, useScale } from './kit';
import { GoogleG, Icon, type IconName } from './graphics';

// ------------------------------------------------------------------ titres

/** Titre centré 28 px et sous-titre 14 px, 28 px plus bas (`heading`). */
export function Heading({ y, title, subtitle }: { y: number; title: string; subtitle: string }) {
  return (
    <>
      <DText x={MW / 2} y={y} size={28} weight={700} anchor="middle" accessibilityRole="text">
        {title}
      </DText>
      <DText x={MW / 2} y={y + 28} size={14} color={C.text2} anchor="middle">
        {subtitle}
      </DText>
    </>
  );
}

/** Étape en orange, titre 34 px plus bas, sous-titre 60 px plus bas (`step_heading`). */
export function StepHeading({ y, step, title, subtitle }: { y: number; step: string; title: string; subtitle: string }) {
  return (
    <>
      <DText x={MW / 2} y={y} size={12} weight={600} color={C.primary} anchor="middle">
        {step}
      </DText>
      <DText x={MW / 2} y={y + 34} size={28} weight={700} anchor="middle">
        {title}
      </DText>
      <DText x={MW / 2} y={y + 60} size={14} color={C.text2} anchor="middle">
        {subtitle}
      </DText>
    </>
  );
}

// ------------------------------------------------------------------ champ de saisie

type FieldState = 'default' | 'focus' | 'error';

interface FieldProps extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  y: number;
  icon: IconName;
  hint: string;
  value: string;
  secure?: boolean;
  error?: boolean;
  /** Force l'état « focus » de la maquette, même sans focus réel. */
  forceFocus?: boolean;
}

/** Champ pilule 52 px, fond #161616 (`dfield`) : contour orange au focus, rouge en erreur. */
export function Field({ y, icon, hint, value, secure, error, forceFocus, onFocus, onBlur, ...input }: FieldProps) {
  const s = useScale();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const state: FieldState = error ? 'error' : focused || forceFocus ? 'focus' : 'default';
  const stroke = { default: C.fieldBorder, focus: C.primary, error: C.error }[state];
  // Les points du mot de passe masqué sont plus grands dans la maquette (22 px au lieu de 15).
  const masked = secure && !visible && value.length > 0;
  const size = masked ? 22 : 15;
  const right = secure ? 54 : 18;

  return (
    <>
      <DRect x={X0} y={y} w={FW} h={52} r={26} fill={C.field} stroke={stroke} sw={state === 'default' ? 1 : 1.5} />
      <Icon name={icon} x={X0 + 18} y={y + 14} color={C.grey} />
      <TextInput
        {...input}
        value={value}
        secureTextEntry={secure && !visible}
        placeholder={hint}
        placeholderTextColor={C.grey}
        selectionColor={C.primary}
        cursorColor={C.primary}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            left: (X0 + 54) * s,
            top: y * s,
            width: (FW - 54 - right) * s,
            height: 52 * s,
            fontSize: (value.length > 0 ? size : 15) * s,
            fontFamily: FONT[400],
            color: C.white,
          },
        ]}
      />
      {secure ? (
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          hitSlop={10}
          style={{ position: 'absolute', left: (X0 + FW - 42) * s, top: (y + 14) * s }}
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={24} color={C.grey} />
        </Pressable>
      ) : null}
    </>
  );
}

// ------------------------------------------------------------------ boutons

interface CtaProps {
  y: number;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  h?: number;
}

/** Bouton principal orange, libellé et chevron centrés (`cta`) ; brun quand il est désactivé. */
export function Cta({ y, label, onPress, disabled, loading, h = 56 }: CtaProps) {
  const s = useScale();
  const off = disabled && !loading;
  const fg = off ? C.disabledFg : C.black;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={({ pressed }) => [
        styles.abs,
        {
          left: X0 * s,
          top: y * s,
          width: FW * s,
          height: h * s,
          borderRadius: (h / 2) * s,
          backgroundColor: off ? C.disabledBg : C.primary,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.row}>
        <Text
          style={{
            marginTop: (h / 2 + 5.8 - 16) * s,
            fontSize: 16 * s,
            lineHeight: 16 * LINE * s,
            fontFamily: FONT[600],
            color: fg,
            includeFontPadding: false,
          }}
        >
          {label}
        </Text>
        <View style={{ marginLeft: 6 * s, marginTop: (h / 2 - 10) * s, width: 20 * s, height: 20 * s }}>
          {loading ? (
            <ActivityIndicator size="small" color={fg} />
          ) : (
            <Icon name="chevron-right" size={20} color={fg} sw={2.4} />
          )}
        </View>
      </View>
    </Pressable>
  );
}

/** Bouton secondaire Google, fond #262626 et contour #333333 (`google_btn`). */
export function GoogleButton({ y, label, onPress, h = 52, loading }: { y: number; label: string; onPress: () => void; h?: number; loading?: boolean }) {
  const s = useScale();
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.abs,
        {
          left: (X0 - 0.5) * s,
          top: (y - 0.5) * s,
          width: (FW + 1) * s,
          height: (h + 1) * s,
          borderRadius: (h / 2 + 0.5) * s,
          backgroundColor: C.surfaceHi,
          borderWidth: s,
          borderColor: C.border,
          opacity: pressed || loading ? 0.7 : 1,
        },
      ]}
    >
      <View style={[styles.row, { marginTop: -0.5 * s }]}>
        <View style={{ marginTop: (h / 2 - 9) * s }}>
          <GoogleG size={18} />
        </View>
        <Text
          style={{
            marginLeft: 12 * s,
            marginTop: (h / 2 + 5.4 - 15) * s,
            fontSize: 15 * s,
            lineHeight: 15 * LINE * s,
            fontFamily: FONT[600],
            color: C.white,
            includeFontPadding: false,
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** Séparateur « ou » (`or_divider`). */
export function OrDivider({ y }: { y: number }) {
  return (
    <>
      <DRect x={X0} y={y} w={FW / 2 - 24} h={1} fill={C.border} />
      <DText x={MW / 2} y={y + 4.5} size={13} weight={500} color={C.grey} anchor="middle">
        ou
      </DText>
      <DRect x={MW / 2 + 24} y={y} w={FW / 2 - 24} h={1} fill={C.border} />
    </>
  );
}

/** Bouton retour rond, en haut à gauche (`back_btn`). */
export function BackButton({ onPress }: { onPress: () => void }) {
  const s = useScale();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={8}
      style={({ pressed }) => [
        styles.abs,
        {
          left: (46 - 22.5) * s,
          top: (70 - 22.5) * s,
          width: 45 * s,
          height: 45 * s,
          borderRadius: 22.5 * s,
          borderWidth: s,
          borderColor: C.white,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Icon name="arrow-left" size={24} color={C.white} />
    </Pressable>
  );
}

// ------------------------------------------------------------------ messages

/** Message d'erreur rouge avec icône (`err`), suivi d'un lien éventuel. */
export function ErrorLine({ y, text, link, onLink }: { y: number; text: string; link?: string; onLink?: () => void }) {
  return (
    <>
      <Icon name="alert-circle" x={X0 + 8} y={y - 12} size={16} color={C.error} />
      <DText x={X0 + 30} y={y} size={12} weight={500} color={C.error} accessibilityRole="alert">
        {text}
        {link ? (
          <>
            {'  '}
            <Text onPress={onLink} accessibilityRole="link" style={{ color: C.primary, fontFamily: FONT[600], textDecorationLine: 'underline' }}>
              {link}
            </Text>
          </>
        ) : null}
      </DText>
    </>
  );
}

/** Encadré d'information 58 px (`info`). */
export function InfoBox({ y, line1, line2, icon = 'info', color = C.info }: { y: number; line1: string; line2: string; icon?: IconName; color?: string }) {
  return (
    <>
      <DRect x={X0} y={y} w={FW} h={58} r={18} fill={C.field} stroke={C.fieldBorder} sw={1} />
      <Icon name={icon} x={X0 + 16} y={y + 17} color={color} />
      <DText x={X0 + 52} y={y + 25} size={13} weight={600}>
        {line1}
      </DText>
      <DText x={X0 + 52} y={y + 43} size={12} color={C.text2}>
        {line2}
      </DText>
    </>
  );
}

/** Bandeau « Trop de tentatives » (écran 14). */
export function LockBanner({ y, line2 }: { y: number; line2: string }) {
  return (
    <>
      <DRect x={X0} y={y} w={FW} h={64} r={18} fill={C.lockBg} stroke={C.error} sw={1} />
      <Icon name="lock" x={X0 + 16} y={y + 20} color={C.error} />
      <DText x={X0 + 52} y={y + 27} size={14} weight={600} accessibilityRole="alert">
        Trop de tentatives
      </DText>
      <DText x={X0 + 52} y={y + 46} size={12} color={C.text2}>
        {line2}
      </DText>
    </>
  );
}

// ------------------------------------------------------------------ critères du mot de passe

export function passwordCriteria(pw: string) {
  return [
    { label: '10 caractères', ok: pw.length >= 10 },
    { label: 'Une majuscule', ok: /[A-Z]/.test(pw) },
    { label: 'Une minuscule', ok: /[a-z]/.test(pw) },
    { label: 'Un chiffre', ok: /\d/.test(pw) },
  ];
}

/** Critères sur deux colonnes, pastille verte quand le critère est rempli (`criteria`). */
export function Criteria({ y, password }: { y: number; password: string }) {
  const s = useScale();
  return (
    <>
      {passwordCriteria(password).map((c, i) => {
        const cx = X0 + 6 + (i % 2) * (FW / 2);
        const cy = y + Math.floor(i / 2) * 20;
        return (
          <React.Fragment key={c.label}>
            <View
              pointerEvents="none"
              style={[
                styles.abs,
                c.ok
                  ? { left: cx * s, top: cy * s, width: 14 * s, height: 14 * s, borderRadius: 7 * s, backgroundColor: C.success }
                  : {
                      left: (cx - 0.75) * s,
                      top: (cy - 0.75) * s,
                      width: 15.5 * s,
                      height: 15.5 * s,
                      borderRadius: 7.75 * s,
                      borderWidth: 1.5 * s,
                      borderColor: C.border,
                    },
              ]}
            />
            <Icon name="check" x={cx + 2} y={cy + 2} size={10} color={c.ok ? C.black : C.border} sw={2.8} />
            <DText x={cx + 20} y={cy + 11} size={12} weight={500} color={c.ok ? C.white : C.grey}>
              {c.label}
            </DText>
          </React.Fragment>
        );
      })}
    </>
  );
}

// ------------------------------------------------------------------ code à 6 chiffres

interface OtpProps {
  y: number;
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  /** Hauteur des cases : 56 px (vérification, avec curseur) ou 52 px (réinitialisation). */
  h?: 52 | 56;
  autoFocus?: boolean;
}

/** Six cases 44 px, rayon 16, chiffres Outfit Bold 22 ; case active orange avec curseur. */
export function OtpInput({ y, value, onChange, error, h = 56, autoFocus }: OtpProps) {
  const s = useScale();
  const [focused, setFocused] = useState(!!autoFocus);
  const cw = 44;
  const gap = (FW - 6 * cw) / 5;
  const cursor = h === 56 && focused && !error ? Math.min(value.length, 5) : -1;

  return (
    <>
      {Array.from({ length: 6 }, (_, i) => {
        const x = X0 + i * (cw + gap);
        const stroke = error ? C.error : i === cursor ? C.primary : C.fieldBorder;
        const sw = error || i === cursor ? 1.5 : 1;
        const digit = value[i] ?? '';
        return (
          <React.Fragment key={i}>
            <DRect x={x} y={y} w={cw} h={h} r={16} fill={C.field} stroke={stroke} sw={sw} />
            {digit ? (
              <DText x={x + cw / 2} y={y + h / 2 + 8.5} size={22} weight={700} anchor="middle">
                {digit}
              </DText>
            ) : null}
            {i === cursor && !digit ? (
              <DRect x={x + cw / 2 - 1} y={y + h / 2 - 12} w={2} h={24} r={1} fill={C.primary} />
            ) : null}
          </React.Fragment>
        );
      })}
      <TextInput
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, 6))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
        caretHidden
        accessibilityLabel="Code de vérification à 6 chiffres"
        style={[styles.abs, styles.otpInput, { left: X0 * s, top: y * s, width: FW * s, height: h * s }]}
      />
    </>
  );
}

/** Ligne « Pas encore de compte ? S'inscrire » et ses variantes. */
export function LinkLine({ y, text, link, onPress, size = 14 }: { y: number; text: string; link: string; onPress: () => void; size?: number }) {
  return (
    <DText x={MW / 2} y={y} size={size} anchor="middle">
      <Span color={C.text2}>{text}</Span>
      <Span color={C.primary} weight={600} onPress={onPress}>
        {link}
      </Span>
    </DText>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', width: '100%', height: '100%' },
  input: {
    position: 'absolute',
    padding: 0,
    margin: 0,
    includeFontPadding: false,
    textAlignVertical: 'center',
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  // Champ réel du code, transparent par-dessus les cases (il reçoit la saisie et le collage).
  otpInput: { opacity: 0.011, color: 'transparent' },
});
