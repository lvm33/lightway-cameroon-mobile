/** Icônes, logo, badge et visuel d'en-tête : mêmes tracés que les maquettes SVG. */
import React from 'react';
import { View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { C, MW } from './design';
import { useScale } from './kit';
import { SYMBOL_PATH, SYMBOL_WIDTH } from './symbolPath';

// ------------------------------------------------------------------ icônes (24 px, trait 2, arrondis)

const ICONS = {
  mail: (
    <>
      <Rect x="3" y="5" width="18" height="14" rx="3" />
      <Path d="M3.5 7.5 12 13l8.5-5.5" />
    </>
  ),
  lock: (
    <>
      <Rect x="4.5" y="10.5" width="15" height="10.5" rx="3" />
      <Path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </>
  ),
  eye: (
    <>
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <Circle cx="12" cy="12" r="3" />
    </>
  ),
  'eye-off': (
    <>
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <Circle cx="12" cy="12" r="3" />
      <Path d="M4 4l16 16" />
    </>
  ),
  user: (
    <>
      <Circle cx="12" cy="8" r="4" />
      <Path d="M4.5 20.5v-.5a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v.5" />
    </>
  ),
  phone: (
    <>
      <Rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <Path d="M11 18h2" />
    </>
  ),
  check: <Path d="M5 12.5l4.5 4.5L19 7.5" />,
  'alert-circle': (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7.5v5.5" />
      <Path d="M12 16.5h.01" />
    </>
  ),
  'alert-triangle': (
    <>
      <Path d="M10.3 4.2 2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z" />
      <Path d="M12 9.5v4.5" />
      <Path d="M12 17h.01" />
    </>
  ),
  info: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 11v5.5" />
      <Path d="M12 7.5h.01" />
    </>
  ),
  'arrow-left': (
    <>
      <Path d="M19 12H5" />
      <Path d="M11 6l-6 6 6 6" />
    </>
  ),
  'chevron-right': <Path d="M9.5 6l6 6-6 6" />,
  key: (
    <>
      <Circle cx="8" cy="15" r="4.5" />
      <Path d="M11.2 11.8 20 3" />
      <Path d="M16.5 6.5l3 3" />
      <Path d="M14 9l2 2" />
    </>
  ),
  'log-out': (
    <>
      <Path d="M9 20.5H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h3" />
      <Path d="M16 16.5l4.5-4.5L16 7.5" />
      <Path d="M20.5 12H9.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  /** Coin supérieur gauche, en px de maquette ; omis pour une icône placée par son parent. */
  x?: number;
  y?: number;
  size?: number;
  color: string;
  sw?: number;
}

export function Icon({ name, x, y, size = 24, color, sw = 2 }: IconProps) {
  const s = useScale();
  const placed = x !== undefined && y !== undefined;
  return (
    <Svg
      width={size * s}
      height={size * s}
      viewBox="0 0 24 24"
      pointerEvents="none"
      style={placed ? { position: 'absolute', left: x * s, top: y * s } : undefined}
    >
      <G fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name]}
      </G>
    </Svg>
  );
}

/** Logo Google multicolore (règles de marque). */
export function GoogleG({ size }: { size: number }) {
  const s = useScale();
  return (
    <Svg width={size * s} height={size * s} viewBox="0 0 24 24" pointerEvents="none">
      <Path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <Path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <Path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <Path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </Svg>
  );
}

/** Symbole Lightway, dont le tracé tient dans une boîte SYMBOL_WIDTH × 100. */
export function BrandSymbol({ x, y, height, color }: { x: number; y: number; height: number; color: string }) {
  const s = useScale();
  const k = height / 100;
  return (
    <Svg
      width={SYMBOL_WIDTH * k * s}
      height={height * s}
      viewBox={`0 0 ${SYMBOL_WIDTH} 100`}
      pointerEvents="none"
      style={{ position: 'absolute', left: x * s, top: y * s }}
    >
      <Path d={SYMBOL_PATH} fill={color} />
    </Svg>
  );
}

// ------------------------------------------------------------------ badges

/** Halo orange : `feDropShadow` d'écart type 10 des maquettes, soit un flou CSS de 20 px. */
function glow(color: string, opacity: number, s: number, blur = 20) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  return { boxShadow: `0px 0px ${blur * s}px 0px rgba(${r}, ${g}, ${b}, ${opacity})` };
}

/** Badge orange au symbole Lightway noir (connexion, inscription). */
export function LogoBadge({ cx, y, size = 56 }: { cx: number; y: number; size?: number }) {
  const s = useScale();
  const k = (size * 0.56) / 100;
  return (
    <>
      <View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: (cx - size / 2) * s,
            top: y * s,
            width: size * s,
            height: size * s,
            borderRadius: size * 0.3 * s,
            backgroundColor: C.primary,
          },
          glow(C.primary, 0.55, s),
        ]}
      />
      <BrandSymbol x={cx - (SYMBOL_WIDTH * k) / 2} y={y + size * 0.22} height={size * 0.56} color={C.black} />
    </>
  );
}

/** Badge orange à icône (clé, téléphone…), avec le même halo. */
export function IconBadge({ cx, y, name, size = 56 }: { cx: number; y: number; name: IconName; size?: number }) {
  const s = useScale();
  const isz = size * 0.5;
  return (
    <>
      <View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: (cx - size / 2) * s,
            top: y * s,
            width: size * s,
            height: size * s,
            borderRadius: size * 0.3 * s,
            backgroundColor: C.primary,
          },
          glow(C.primary, 0.55, s),
        ]}
      />
      <Icon name={name} x={cx - isz / 2} y={y + (size - isz) / 2} size={isz} color={C.black} sw={2.2} />
    </>
  );
}

/** Pastille verte de succès (réinitialisation confirmée). */
export function SuccessBadge({ cx, cy, r = 40 }: { cx: number; cy: number; r?: number }) {
  const s = useScale();
  return (
    <>
      <View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: (cx - r) * s,
            top: (cy - r) * s,
            width: 2 * r * s,
            height: 2 * r * s,
            borderRadius: r * s,
            backgroundColor: C.success,
          },
          glow(C.success, 0.6, s, 28),
        ]}
      />
      <Icon name="check" x={cx - 22} y={cy - 22} size={44} color={C.white} sw={2.6} />
    </>
  );
}

// ------------------------------------------------------------------ visuel d'en-tête

/**
 * Photo de route fondue dans le noir (`hero` des maquettes) : la photo est déjà recadrée
 * comme dans la maquette ; deux dégradés l'assombrissent en bas et sous la barre d'état.
 */
export function Hero({ source, h, fadeFrom }: { source: ImageSource | number; h: number; fadeFrom: number }) {
  const s = useScale();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: MW * s, height: h * s }}>
      <Image source={source} style={{ width: MW * s, height: h * s }} contentFit="cover" />
      <Svg
        width={MW * s}
        height={h * s}
        viewBox={`0 0 ${MW} ${h}`}
        style={{ position: 'absolute', left: 0, top: 0 }}
      >
        <Defs>
          <LinearGradient id="fondu-bas" x1="0" y1={fadeFrom} x2="0" y2={h} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#000" stopOpacity={0} />
            <Stop offset="0.65" stopColor="#000" stopOpacity={0.85} />
            <Stop offset="1" stopColor="#000" stopOpacity={1} />
          </LinearGradient>
          <LinearGradient id="fondu-haut" x1="0" y1="0" x2="0" y2="90" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#000" stopOpacity={0.55} />
            <Stop offset="1" stopColor="#000" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y={fadeFrom} width={MW} height={h - fadeFrom} fill="url(#fondu-bas)" />
        <Rect x="0" y="0" width={MW} height="90" fill="url(#fondu-haut)" />
      </Svg>
    </View>
  );
}

export const HEROS = {
  connexion: { source: require('@/assets/images/auth/hero-connexion.jpg'), h: 420, fadeFrom: 150 },
  inscription: { source: require('@/assets/images/auth/hero-inscription.jpg'), h: 330, fadeFrom: 110 },
  oubli: { source: require('@/assets/images/auth/hero-oubli.jpg'), h: 420, fadeFrom: 150 },
  reinitialisation: { source: require('@/assets/images/auth/hero-reinitialisation.jpg'), h: 300, fadeFrom: 70 },
  confirmation: { source: require('@/assets/images/auth/hero-confirmation.jpg'), h: 470, fadeFrom: 180 },
  verification: { source: require('@/assets/images/auth/hero-verification.jpg'), h: 400, fadeFrom: 130 },
} as const;
