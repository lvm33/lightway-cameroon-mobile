import React, { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '@/constants/tokens';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { useDesignScale } from '@/hooks/useDesignScale';
import {
  googleSignInSetupError,
  isGoogleSignInConfigured,
  useGoogleAuth,
} from '@/hooks/useGoogleAuth';
import { AppButton } from '@/components/AppButton';
import { BrandLogo } from '@/components/BrandLogo';
import { FormField } from '@/components/FormField';
import { ErrorBanner } from '@/components/ErrorBanner';
import { useAuth } from '@/context/AuthContext';
import {
  AuthApiError,
  login,
  loginWithGoogle,
  register,
  resendVerificationCode,
} from '@/services/authApi';
import { normalizeIdentifiant, splitFullName } from '@/utils/contact';

type AuthMode = 'login' | 'register';

function validatePassword(password: string): string | null {
  if (password.length < 10) {
    return 'Le mot de passe doit contenir au moins 10 caractères.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Le mot de passe doit contenir au moins une lettre majuscule.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Le mot de passe doit contenir au moins une lettre minuscule.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Le mot de passe doit contenir au moins un chiffre.';
  }
  return null;
}

/** Message du verrouillage temporaire (429), à partir de l'en-tête Retry-After. */
function lockMessage(seconds: number): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `Trop de tentatives. Réessayez dans ${minutes} minute${minutes > 1 ? 's' : ''}.`;
}

export default function AuthIndexScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ passwordReset?: string }>();
  const { setSession, continueAsGuest } = useAuth();
  const { request: googleRequest, promptAsync, getIdTokenFromResult } = useGoogleAuth();
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [cguAccepted, setCguAccepted] = useState(false);
  // Fin du verrouillage temporaire après trop d'échecs de connexion (réponse 429).
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  useEffect(() => {
    if (lockedUntil === null) return;
    const timer = setTimeout(() => {
      setLockedUntil(null);
      setErrorMessage(null);
    }, Math.max(0, lockedUntil - Date.now()));
    return () => clearTimeout(timer);
  }, [lockedUntil]);

  const isLogin = mode === 'login';
  const passwordResetDone = params.passwordReset === '1';

  const criteria = [
    { label: '10 caractères', ok: password.length >= 10 },
    { label: 'Une majuscule', ok: /[A-Z]/.test(password) },
    { label: 'Une minuscule', ok: /[a-z]/.test(password) },
    { label: 'Un chiffre', ok: /\d/.test(password) },
  ];

  const handleSubmit = async () => {
    setErrorMessage(null);
    const identifiant = normalizeIdentifiant(phone);

    if (!identifiant) {
      setErrorMessage('Veuillez saisir votre e-mail ou votre numéro de téléphone.');
      return;
    }

    if (isLogin) {
      // Aucune règle de robustesse à la connexion : le serveur compare simplement.
      if (!password) {
        setErrorMessage('Veuillez saisir votre mot de passe.');
        return;
      }
    } else {
      if (!splitFullName(fullName)) {
        setErrorMessage('Veuillez saisir votre prénom et votre nom.');
        return;
      }
      const passwordError = validatePassword(password);
      if (passwordError) {
        setErrorMessage(passwordError);
        return;
      }
      if (!cguAccepted) {
        setErrorMessage('Veuillez accepter les conditions d’utilisation.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        const tokens = await login(identifiant, password);
        await setSession(tokens);
        router.replace('/(app)');
        return;
      }

      const names = splitFullName(fullName)!;
      await register({
        ...names,
        identifiant,
        motDePasse: password,
        accepteConditions: true,
        // Demandé au premier usage de la carte, pas à l'inscription (cahier de conception).
        consentementLocalisation: false,
      });
      router.push({ pathname: '/(auth)/verify', params: { identifiant } });
    } catch (error) {
      if (!(error instanceof AuthApiError)) {
        setErrorMessage('Impossible de traiter votre demande pour le moment.');
        return;
      }
      if (error.code === 'COMPTE_NON_VERIFIE') {
        // Compte créé mais jamais vérifié : on renvoie un code et on ouvre sa saisie.
        await resendVerificationCode(identifiant).catch(() => undefined);
        router.push({ pathname: '/(auth)/verify', params: { identifiant } });
        return;
      }
      if (error.code === 'TROP_DE_TENTATIVES') {
        const seconds = error.retryAfter ?? 15 * 60;
        setLockedUntil(Date.now() + seconds * 1000);
        setErrorMessage(lockMessage(seconds));
        return;
      }
      setErrorMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = async () => {
    setErrorMessage(null);
    await continueAsGuest();
    router.replace('/(app)/coming-soon');
  };

  const handleGoogle = async () => {
    setErrorMessage(null);

    if (!isGoogleSignInConfigured) {
      setErrorMessage(googleSignInSetupError());
      return;
    }

    if (!googleRequest) {
      setErrorMessage('La connexion Google est en cours de préparation. Réessayez.');
      return;
    }

    setGoogleLoading(true);
    try {
      const result = await promptAsync();

      if (result.type === 'cancel' || result.type === 'dismiss') {
        return;
      }

      if (result.type !== 'success') {
        setErrorMessage('La connexion Google a échoué. Réessayez.');
        return;
      }

      const idToken = await getIdTokenFromResult(result);
      if (!idToken) {
        setErrorMessage('Impossible de récupérer le compte Google. Réessayez.');
        return;
      }

      const tokens = await loginWithGoogle(idToken);
      await setSession(tokens);
      router.replace('/(app)');
    } catch (error) {
      setErrorMessage(
        error instanceof AuthApiError
          ? error.message
          : 'Impossible de vous connecter avec Google pour le moment.',
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setErrorMessage(null);
    router.push({
      pathname: '/(auth)/forgot-password',
      params: { identifiant: normalizeIdentifiant(phone) },
    });
  };

  const fieldIcon = (source: number) => (
    <Image source={source} style={styles.fieldIcon} contentFit="contain" />
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.frame}>
            <View style={styles.topGlow} pointerEvents="none">
              {[
                { size: 150, alpha: 0.012 },
                { size: 120, alpha: 0.02 },
                { size: 90, alpha: 0.032 },
                { size: 60, alpha: 0.05 },
                { size: 30, alpha: 0.075 },
              ].map((glow) => (
                <View
                  key={glow.size}
                  style={[
                    styles.glowCircle,
                    {
                      width: glow.size * scale,
                      height: glow.size * scale,
                      right: (-glow.size / 2) * scale,
                      top: (-glow.size / 2) * scale,
                      borderRadius: (glow.size / 2) * scale,
                      backgroundColor: `rgba(250, 126, 2, ${glow.alpha})`,
                    },
                  ]}
                />
              ))}
            </View>

            <View style={[styles.logoSlot, { left: 20 * scale, top: 42 * scale }]}>
              <BrandLogo scale={scale} />
            </View>

            <Text
              style={[
                styles.headerTitle,
                { left: 20 * scale, top: 88 * scale, fontSize: 20 * scale, lineHeight: 20 * scale },
              ]}
            >
              {isLogin ? 'Bon retour sur la route' : 'Créez votre compte'}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.headerSubtitle,
                {
                  left: 20 * scale,
                  top: 113 * scale,
                  width: (DESIGN_WIDTH - 40) * scale,
                  fontSize: 11.8 * scale,
                  lineHeight: 20 * scale,
                },
              ]}
            >
              {isLogin
                ? 'Connectez-vous pour continuer votre trajet.'
                : 'Signalez les dangers, aidez les autres conducteurs.'}
            </Text>

            <View style={styles.sheet} />

            <View
              style={[
                styles.tabs,
                {
                  left: 23 * scale,
                  top: (isLogin ? 170 : 167) * scale,
                  width: 263 * scale,
                  height: 41 * scale,
                  borderRadius: 21 * scale,
                },
              ]}
            >
              <View
                style={[
                  styles.activeTab,
                  {
                    left: (isLogin ? 3 : 130) * scale,
                    top: 3 * scale,
                    width: 130 * scale,
                    height: 35 * scale,
                    borderRadius: 18 * scale,
                  },
                ]}
              />
              <Pressable
                onPress={() => {
                  setMode('login');
                  setErrorMessage(null);
                }}
                style={[
                  styles.tabLabel,
                  {
                    left: 3 * scale,
                    top: 3 * scale,
                    width: 130 * scale,
                    height: 35 * scale,
                  },
                ]}
              >
                <Text style={[styles.tabText, isLogin && styles.tabTextActive]}>Connexion</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setMode('register');
                  setErrorMessage(null);
                }}
                style={[
                  styles.tabLabel,
                  {
                    left: 130 * scale,
                    top: 3 * scale,
                    width: 130 * scale,
                    height: 35 * scale,
                  },
                ]}
              >
                <Text style={[styles.tabText, !isLogin && styles.tabTextActive]}>Inscription</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => void handleGoogle()}
              disabled={googleLoading}
              accessibilityRole="button"
              accessibilityLabel={isLogin ? 'Continuer avec Google' : 'S’inscrire avec Google'}
              style={({ pressed }) => [
                styles.googleButton,
                {
                  left: 20 * scale,
                  top: (isLogin ? 231 : 221) * scale,
                  width: 266 * scale,
                  height: 48 * scale,
                  borderRadius: 24 * scale,
                  gap: 9 * scale,
                },
                pressed && styles.pressed,
              ]}
            >
              <Image
                source={require('@/assets/images/icons/google.svg')}
                style={styles.googleIcon}
                contentFit="contain"
              />
              <Text style={[styles.googleText, { fontSize: 13 * scale }]}>
                {isLogin ? 'Continuer avec Google' : 'S’inscrire avec Google'}
              </Text>
            </Pressable>

            <View
              style={[
                styles.separator,
                {
                  left: 20 * scale,
                  top: (isLogin ? 296 : 279) * scale,
                  width: 266 * scale,
                  height: 20 * scale,
                  gap: 9 * scale,
                },
              ]}
            >
              <View style={styles.separatorLine} />
              <Text style={[styles.separatorText, { fontSize: 9.8 * scale }]}>
                {isLogin ? 'ou avec vos identifiants' : 'ou avec un e-mail ou un téléphone'}
              </Text>
              <View style={styles.separatorLine} />
            </View>

            {errorMessage ? (
              <View
                style={[
                  styles.errorSlot,
                  { left: 20 * scale, top: (isLogin ? 486 : 576) * scale, width: 266 * scale },
                ]}
              >
                <ErrorBanner message={errorMessage} scale={scale} />
              </View>
            ) : passwordResetDone && isLogin ? (
              <View
                style={[
                  styles.errorSlot,
                  { left: 20 * scale, top: 486 * scale, width: 266 * scale },
                ]}
              >
                <Text style={[styles.successText, { fontSize: 10 * scale }]}>
                  Mot de passe réinitialisé. Connectez-vous avec le nouveau mot de passe.
                </Text>
              </View>
            ) : null}

            {!isLogin ? (
              <View
                style={[
                  styles.fieldSlot,
                  { left: 20 * scale, top: 299 * scale, width: 266 * scale },
                ]}
              >
                <FormField
                  label="Prénom et nom"
                  placeholder="Aïcha Ndong"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  scale={scale}
                  leftIcon={fieldIcon(require('@/assets/images/icons/user.svg'))}
                />
              </View>
            ) : null}

            <View
              style={[
                styles.fieldSlot,
                {
                  left: 20 * scale,
                  top: (isLogin ? 323 : 364) * scale,
                  width: 266 * scale,
                },
              ]}
            >
              <FormField
                label="E-mail ou téléphone"
                placeholder={isLogin ? 'aicha.ndong@exemple.cm' : 'E-mail ou +237 6XX XX XX XX'}
                value={phone}
                onChangeText={setPhone}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                scale={scale}
                leftIcon={fieldIcon(
                  isLogin
                    ? require('@/assets/images/icons/mail.svg')
                    : require('@/assets/images/icons/phone.svg'),
                )}
              />
            </View>

            <View
              style={[
                styles.fieldSlot,
                {
                  left: 20 * scale,
                  top: (isLogin ? 394 : 428) * scale,
                  width: 266 * scale,
                },
              ]}
            >
              <FormField
                label="Mot de passe"
                placeholder="Mot de passe"
                value={password}
                onChangeText={setPassword}
                isPassword
                scale={scale}
                leftIcon={fieldIcon(require('@/assets/images/icons/lock.svg'))}
              />
            </View>

            {isLogin ? (
              <Pressable
                onPress={handleForgotPassword}
                accessibilityRole="link"
                style={({ pressed }) => [
                  styles.forgotSlot,
                  { right: 20 * scale, top: 472 * scale },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.forgotText, { fontSize: 11.5 * scale }]}>
                  Mot de passe oublié ?
                </Text>
              </Pressable>
            ) : (
              <>
                <View style={[styles.criteriaRow, { top: 500 * scale }]}>
                  {criteria.slice(0, 2).map((item, index) => (
                    <View
                      key={item.label}
                      style={[
                        styles.criterion,
                        {
                          left: (index === 0 ? 23 : 156) * scale,
                          gap: 7 * scale,
                          height: 20 * scale,
                        },
                      ]}
                    >
                      <Image
                        source={
                          item.ok
                            ? require('@/assets/images/icons/criteria-on.svg')
                            : require('@/assets/images/icons/criteria-off.svg')
                        }
                        style={styles.criterionIcon}
                        contentFit="contain"
                      />
                      <Text style={[styles.criterionText, item.ok && styles.criterionTextOk, { fontSize: 10 * scale }]}>
                        {item.label}
                      </Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.criteriaRow, { top: 519 * scale }]}>
                  {criteria.slice(2, 4).map((item, index) => (
                    <View
                      key={item.label}
                      style={[
                        styles.criterion,
                        {
                          left: (index === 0 ? 23 : 156) * scale,
                          gap: 7 * scale,
                          height: 20 * scale,
                        },
                      ]}
                    >
                      <Image
                        source={
                          item.ok
                            ? require('@/assets/images/icons/criteria-on.svg')
                            : require('@/assets/images/icons/criteria-off.svg')
                        }
                        style={styles.criterionIcon}
                        contentFit="contain"
                      />
                      <Text style={[styles.criterionText, item.ok && styles.criterionTextOk, { fontSize: 10 * scale }]}>
                        {item.label}
                      </Text>
                    </View>
                  ))}
                </View>

                <Pressable
                  onPress={() => setCguAccepted((prev) => !prev)}
                  style={[
                    styles.checkbox,
                    {
                      left: 20 * scale,
                      top: 554 * scale,
                      width: 19 * scale,
                      height: 19 * scale,
                      borderRadius: 5 * scale,
                      borderWidth: 1.5 * scale,
                    },
                    cguAccepted ? styles.checkboxOn : styles.checkboxOff,
                  ]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: cguAccepted }}
                >
                  {cguAccepted ? (
                    <Image
                      source={require('@/assets/images/icons/check.svg')}
                      style={styles.checkIcon}
                      contentFit="contain"
                    />
                  ) : null}
                </Pressable>
                <Text style={[styles.cguLine, { left: 49 * scale, top: 549 * scale, fontSize: 10 * scale }]}>
                  J’accepte les conditions d’utilisation
                </Text>
                <Text style={[styles.cguLine, { left: 49 * scale, top: 562 * scale, fontSize: 10 * scale }]}>
                  et la politique de confidentialité.
                </Text>
              </>
            )}

            <AppButton
              title={isLogin ? 'Se connecter' : 'Créer mon compte'}
              onPress={() => void handleSubmit()}
              loading={submitting}
              disabled={isLogin && lockedUntil !== null}
              scale={scale}
              style={[
                styles.cta,
                {
                  left: 20 * scale,
                  top: (isLogin ? 507 : 595) * scale,
                  width: 266 * scale,
                  height: 47 * scale,
                  borderRadius: 24 * scale,
                },
              ]}
            />

            {isLogin ? (
              <>
                <Pressable
                  onPress={() => void handleGuest()}
                  style={({ pressed }) => [
                    styles.guestButton,
                    { top: 577 * scale },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.guestText, { fontSize: 11.5 * scale }]}>
                    Continuer sans compte {'\u00a0'}→
                  </Text>
                </Pressable>
                <Text style={[styles.footerNote, { top: 595 * scale, fontSize: 9.8 * scale }]}>
                  Carte, navigation et alertes restent accessibles.
                </Text>
              </>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.black,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.black,
    },
    frame: {
      width: DESIGN_WIDTH * scale,
      height: DESIGN_HEIGHT * scale,
      backgroundColor: colors.black,
      overflow: 'hidden',
    },
    topGlow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
    },
    glowCircle: {
      position: 'absolute',
    },
    logoSlot: {
      position: 'absolute',
    },
    headerTitle: {
      position: 'absolute',
      fontFamily: 'Outfit_600SemiBold',
      color: colors.white,
    },
    headerSubtitle: {
      position: 'absolute',
      fontFamily: 'Outfit_400Regular',
      color: '#A3A3A3',
      includeFontPadding: false,
    },
    sheet: {
      position: 'absolute',
      left: 0,
      top: 150 * scale,
      width: DESIGN_WIDTH * scale,
      height: 530 * scale,
      backgroundColor: colors.white,
      borderTopLeftRadius: 26 * scale,
      borderTopRightRadius: 26 * scale,
    },
    tabs: {
      position: 'absolute',
      backgroundColor: colors.surfaceLight,
    },
    activeTab: {
      position: 'absolute',
      backgroundColor: colors.black,
    },
    tabLabel: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabText: {
      fontFamily: 'Outfit_600SemiBold',
      fontSize: 11.5 * scale,
      color: '#666666',
    },
    tabTextActive: {
      color: colors.white,
    },
    googleButton: {
      position: 'absolute',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.white,
      borderWidth: 1 * scale,
      borderColor: '#C9C9C9',
    },
    googleIcon: {
      width: 19 * scale,
      height: 19 * scale,
    },
    googleText: {
      fontFamily: 'Outfit_600SemiBold',
      color: colors.black,
    },
    separator: {
      position: 'absolute',
      flexDirection: 'row',
      alignItems: 'center',
    },
    separatorLine: {
      flex: 1,
      height: 1 * scale,
      backgroundColor: '#DDDDDD',
    },
    separatorText: {
      fontFamily: 'Outfit_400Regular',
      color: '#777777',
      includeFontPadding: false,
    },
    errorSlot: {
      position: 'absolute',
      zIndex: 5,
    },
    fieldSlot: {
      position: 'absolute',
      zIndex: 2,
    },
    fieldIcon: {
      width: 20 * scale,
      height: 20 * scale,
    },
    forgotSlot: {
      position: 'absolute',
      zIndex: 3,
    },
    forgotText: {
      fontFamily: 'Outfit_600SemiBold',
      color: colors.black,
    },
    successText: {
      fontFamily: 'Outfit_500Medium',
      color: colors.success,
    },
    criteriaRow: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
      height: 20 * scale,
    },
    criterion: {
      position: 'absolute',
      top: 0,
      flexDirection: 'row',
      alignItems: 'center',
    },
    criterionIcon: {
      width: 14 * scale,
      height: 14 * scale,
    },
    criterionText: {
      fontFamily: 'Outfit_400Regular',
      color: '#999999',
      includeFontPadding: false,
    },
    criterionTextOk: {
      color: '#222222',
    },
    checkbox: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxOn: {
      backgroundColor: colors.orange,
      borderColor: colors.orange,
    },
    checkboxOff: {
      backgroundColor: colors.white,
      borderColor: '#BBBBBB',
    },
    checkIcon: {
      width: 13 * scale,
      height: 13 * scale,
    },
    cguLine: {
      position: 'absolute',
      fontFamily: 'Outfit_400Regular',
      color: colors.black,
      lineHeight: 15 * scale,
    },
    cta: {
      position: 'absolute',
      zIndex: 4,
    },
    guestButton: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
      alignItems: 'center',
    },
    guestText: {
      fontFamily: 'Outfit_600SemiBold',
      color: colors.black,
    },
    footerNote: {
      position: 'absolute',
      left: 0,
      width: DESIGN_WIDTH * scale,
      textAlign: 'center',
      fontFamily: 'Outfit_400Regular',
      color: '#777777',
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
