import React, { useRef, type ComponentRef } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, spacing, typography } from '@/constants/tokens';

interface OtpCodeInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  /** Message affiché sous les cases, ou true pour seulement passer les cases en rouge. */
  error?: string | boolean;
}

export function OtpCodeInput({
  value,
  onChange,
  length = 6,
  error,
}: OtpCodeInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const digits = value.split('');

  const handleChangeText = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, length);
    onChange(cleaned);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Code de vérification</Text>

      <Pressable onPress={() => inputRef.current?.focus()} style={styles.boxesRow}>
        {Array.from({ length }).map((_, index) => {
          const char = digits[index] ?? '';
          const isActive =
            value.length === index || (value.length === length && index === length - 1);

          return (
            <View
              key={index}
              style={[
                styles.box,
                isActive && styles.boxActive,
                Boolean(error) && styles.boxError,
              ]}
            >
              <Text style={styles.digit}>{char}</Text>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChangeText}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        accessibilityLabel={`Code de vérification à ${length} chiffres`}
        maxLength={length}
        style={styles.hiddenInput}
      />

      {typeof error === 'string' && error.length > 0 && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    fontSize: 11,
    fontFamily: typography.bodyMedium.fontFamily,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  boxesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  box: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.charcoal,
  },
  boxError: {
    borderColor: colors.error,
    backgroundColor: colors.errorBg,
  },
  digit: {
    ...typography.title2,
    fontSize: 20,
    color: colors.textPrimary,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: 6,
  },
});