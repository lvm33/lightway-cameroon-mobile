import React from 'react';
import Svg, { Circle, ClipPath, Defs, G, Polygon, Rect } from 'react-native-svg';
import { colors } from '../lib/theme';

/** Illustration « En chantier » : barrière rayée, cône et lampe, sur halos concentriques */
export function RoadworksIllustration({ size = 200 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx={100} cy={100} r={98} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={1} />
      <Circle cx={100} cy={100} r={80} fill="rgba(250,126,2,0.06)" stroke="rgba(250,126,2,0.18)" strokeWidth={1} />

      {/* poteaux */}
      <Rect x={52} y={108} width={8} height={48} rx={2} fill="#555" />
      <Rect x={118} y={108} width={8} height={48} rx={2} fill="#555" />
      <Rect x={44} y={154} width={24} height={6} rx={2} fill="#444" />
      <Rect x={110} y={154} width={24} height={6} rx={2} fill="#444" />

      {/* planche rayée */}
      <Defs>
        <ClipPath id="board">
          <Rect x={36} y={74} width={106} height={36} rx={4} />
        </ClipPath>
      </Defs>
      <Rect x={36} y={74} width={106} height={36} rx={4} fill={colors.orange} />
      <G clipPath="url(#board)">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Polygon
            key={i}
            points={`${30 + i * 22},110 ${42 + i * 22},110 ${60 + i * 22},74 ${48 + i * 22},74`}
            fill="#1A1A1A"
          />
        ))}
      </G>

      {/* lampe */}
      <Rect x={50} y={64} width={12} height={10} rx={3} fill="#F5C242" />
      <Rect x={53} y={60} width={6} height={4} rx={2} fill="#C9971C" />

      {/* cône */}
      <Rect x={140} y={150} width={38} height={7} rx={2} fill="#1A1A1A" />
      <Polygon points="148,150 170,150 163,104 155,104" fill={colors.orange} />
      <Polygon points="151,132 167,132 165,124 153,124" fill="#FFFFFF" />
    </Svg>
  );
}
