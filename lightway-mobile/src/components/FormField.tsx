import React, { useState } from 'react';
import { Image } from 'expo-image';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { colors } from '@/constants/tokens';

interface FormFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  isPassword?: boolean;
  leftIcon?: React.ReactNode;
  scale?: number;
}

export function FormField({
  label,
  error,
  isPassword = false,
  leftIcon,
  secureTextEntry,
  scale = 1,
  ...inputProps
}: FormFieldProps) {
  const [hidden, setHidden] = useState(isPassword);
  const [focused, setFocused] = useState(false);
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  const effectiveSecure = isPassword ? hidden : Boolean(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputBox,
          focused && styles.inputFocused,
          Boolean(error) && styles.inputError,
        ]}
      >
        {leftIcon && <View style={styles.iconSlot}>{leftIcon}</View>}
        <TextInput
          {...inputProps}
          secureTextEntry={effectiveSecure}
          placeholderTextColor={colors.placeholder}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[styles.input, effectiveSecure && styles.secureInput]}
        />
        {isPassword && (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10 * scale}
            style={styles.toggleBtn}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}
          >
            <Image
              source={require('@/assets/images/icons/eye.svg')}
              style={styles.eye}
              contentFit="contain"
            />
          </Pressable>
        )}
      </View>
      {Boolean(error) && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    wrapper: {
      width: '100%',
    },
    label: {
      fontFamily: 'Outfit_400Regular',
      fontSize: 10 * scale,
      lineHeight: 20 * scale,
      color: '#666666',
      marginBottom: 1 * scale,
    },
    inputBox: {
      height: 44 * scale,
      backgroundColor: colors.inputBg,
      borderRadius: 22 * scale,
      borderWidth: 1.5 * scale,
      borderColor: 'transparent',
      paddingHorizontal: 14 * scale,
      flexDirection: 'row',
      alignItems: 'center',
    },
    inputFocused: {
      borderColor: colors.textPrimary,
    },
    inputError: {
      borderColor: colors.error,
    },
    iconSlot: {
      marginRight: 9 * scale,
    },
    input: {
      flex: 1,
      fontFamily: 'Outfit_400Regular',
      fontSize: 12.5 * scale,
      lineHeight: 20 * scale,
      color: colors.textPrimary,
      paddingVertical: 0,
      paddingRight: 6 * scale,
    },
    secureInput: {
      letterSpacing: 1 * scale,
    },
    toggleBtn: {
      justifyContent: 'center',
    },
    eye: {
      width: 20 * scale,
      height: 20 * scale,
    },
    errorText: {
      fontFamily: 'Outfit_400Regular',
      fontSize: 10 * scale,
      color: colors.error,
      marginTop: 4 * scale,
    },
  });
}
