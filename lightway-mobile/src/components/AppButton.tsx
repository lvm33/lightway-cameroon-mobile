import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, typography } from '@/constants/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'darkSurface' | 'ghost';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  leftIcon?: React.ReactNode;
  scale?: number;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  leftIcon,
  scale = 1,
}: AppButtonProps) {
  const styles = React.useMemo(() => createStyles(scale), [scale]);
  const isDisabled = disabled || loading;

  const textColor =
    variant === 'primary'
      ? colors.textOnOrange
      : variant === 'darkSurface'
        ? colors.textInverse
        : colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'darkSurface' && styles.darkSurface,
        variant === 'ghost' && styles.ghost,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.label, { color: textColor }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    base: {
      height: 47 * scale,
      borderRadius: 24 * scale,
      paddingHorizontal: 16 * scale,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8 * scale,
    },
    primary: {
      backgroundColor: colors.orange,
    },
    secondary: {
      backgroundColor: colors.white,
      borderWidth: 1 * scale,
      borderColor: colors.borderSubtle,
    },
    darkSurface: {
      backgroundColor: colors.charcoal,
      borderWidth: 1 * scale,
      borderColor: colors.borderDark,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    disabled: {
      opacity: 0.5,
    },
    pressed: {
      opacity: 0.88,
    },
    label: {
      ...typography.bodyMedium,
      fontFamily: 'Outfit_600SemiBold',
      fontSize: 13 * scale,
      lineHeight: 20 * scale,
      letterSpacing: 0.2 * scale,
    },
  });
}
