/**
 * Écran de démarrage orange — maquette 22 (gen_splash.splash) : fond dégradé granuleux,
 * logo monochrome noir centré (seule déclinaison autorisée sur l'orange) et indicateur
 * de chargement. Il prend le relais du splash natif, puis s'efface quand l'application est prête.
 */
import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { C, FONT, LINE, MW } from './design';
import { SYMBOL_PATH, SYMBOL_WIDTH } from './symbolPath';

/** Logo de 56 px de haut (logo_centered) : symbole, puis « Lightway » et « Cameroon ». */
const LOGO_H = 56;
const K = LOGO_H / 100;
const TEXT_W = 181; // largeur de « Lightway » en Outfit Medium 43,68 px
const LOGO_W = SYMBOL_WIDTH * K + LOGO_H * 0.28 + TEXT_W;
const R = 26;

/** Arc de 300° de l'indicateur, du haut (−90°) à 210°. */
const arc = (() => {
  const p = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(R + 2 + R * Math.cos(a)).toFixed(2)} ${(R + 2 + R * Math.sin(a)).toFixed(2)}`;
  };
  return `M${p(-90)} A${R} ${R} 0 1 1 ${p(210)}`;
})();

export function BrandSplash({ ready }: { ready: boolean }) {
  const { width, height } = useWindowDimensions();
  const s = width / MW;
  const [visible, setVisible] = useState(true);
  // Valeurs animées créées une seule fois (état stable, pas de ref lue pendant le rendu).
  const [opacity] = useState(() => new Animated.Value(1));
  const [spin] = useState(() => new Animated.Value(0));
  const [rotate] = useState(() => spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  useEffect(() => {
    if (!ready) return;
    Animated.timing(opacity, { toValue: 0, duration: 350, delay: 250, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setVisible(false);
    });
  }, [ready, opacity]);

  if (!visible) return null;

  // Logo centré 8 px au-dessus du milieu, indicateur à 116 px du bas, comme dans la maquette.
  const logoX = (width - LOGO_W * s) / 2;
  const logoY = height / 2 - (8 + LOGO_H / 2) * s;
  const textX = logoX + (SYMBOL_WIDTH * K + LOGO_H * 0.28) * s;
  const text = (size: number, baseline: number, weight: 400 | 500, dx = 0) => ({
    position: 'absolute' as const,
    left: textX + dx * s,
    top: logoY + (baseline - size) * s,
    fontSize: size * s,
    lineHeight: size * LINE * s,
    fontFamily: FONT[weight],
    color: C.black,
    includeFontPadding: false,
  });

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity, zIndex: 10 }]}
      pointerEvents={ready ? 'none' : 'auto'}
      onLayout={() => void SplashScreen.hideAsync().catch(() => undefined)}
      accessibilityLabel="Lightway Cameroon, chargement"
    >
      <Image source={require('@/assets/images/auth/splash-orange.jpg')} style={StyleSheet.absoluteFill} contentFit="cover" />

      <Svg
        width={SYMBOL_WIDTH * K * s}
        height={LOGO_H * s}
        viewBox={`0 0 ${SYMBOL_WIDTH} 100`}
        style={{ position: 'absolute', left: logoX, top: logoY }}
      >
        <Path d={SYMBOL_PATH} fill={C.black} />
      </Svg>
      <Text style={text(LOGO_H * 0.78, LOGO_H * 0.66, 500)}>Lightway</Text>
      <Text style={text(LOGO_H * 0.42, LOGO_H * 1.14, 400, LOGO_H * 0.02)}>Cameroon</Text>

      <View
        style={{
          position: 'absolute',
          left: width / 2 - (R + 2) * s,
          top: height - (116 + R + 2) * s,
          width: (2 * R + 4) * s,
          height: (2 * R + 4) * s,
        }}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${2 * R + 4} ${2 * R + 4}`} style={StyleSheet.absoluteFill}>
          <Circle cx={R + 2} cy={R + 2} r={R} stroke={C.black} strokeOpacity={0.25} strokeWidth={2} fill="none" />
        </Svg>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${2 * R + 4} ${2 * R + 4}`}>
            <Defs>
              <LinearGradient id="arc" x1={2 * R + 2} y1="2" x2="2" y2={2 * R + 2} gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor={C.black} stopOpacity={0.15} />
                <Stop offset="1" stopColor={C.black} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Path d={arc} stroke="url(#arc)" strokeWidth={2.5} strokeLinecap="round" fill="none" />
          </Svg>
        </Animated.View>
      </View>
    </Animated.View>
  );
}
