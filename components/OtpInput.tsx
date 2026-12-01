import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts } from '../lib/theme';

type Props = { length?: number; value: string; onChange: (v: string) => void; error?: boolean };

/** Saisie du code : un seul TextInput caché + cases d'affichage */
export function OtpInput({ length = 6, value, onChange, error }: Props) {
  const ref = useRef<TextInput>(null);
  const [focused, setFocused] = useState(true);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setBlink((b) => !b), 530);
    return () => clearInterval(t);
  }, []);

  return (
    <Pressable onPress={() => ref.current?.focus()} accessibilityLabel="Code de vérification">
      <View style={styles.row}>
        {Array.from({ length }).map((_, i) => {
          const char = value[i];
          const active = focused && i === value.length && value.length < length;
          return (
            <View key={i} style={[styles.box, active && styles.boxActive, error && styles.boxError]}>
              {char ? (
                <Text style={styles.char}>{char}</Text>
              ) : active && blink ? (
                <View style={styles.caret} />
              ) : null}
            </View>
          );
        })}
      </View>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  box: {
    width: 46,
    height: 58,
    borderRadius: 14,
    backgroundColor: colors.light,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { backgroundColor: colors.white, borderColor: colors.black },
  boxError: { borderColor: colors.error, backgroundColor: colors.white },
  char: { fontFamily: fonts.bold, fontSize: 22, color: colors.black },
  caret: { width: 2, height: 24, backgroundColor: colors.orange },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
});
