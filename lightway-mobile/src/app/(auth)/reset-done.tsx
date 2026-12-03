/**
 * Mot de passe modifié — maquette 19. Coordonnées reprises de gen_v3.screen_reset_done.
 */
import React from 'react';
import { useRouter } from 'expo-router';
import { C, MH, MW } from '@/components/auth/design';
import { AuthFrame, DText } from '@/components/auth/kit';
import { HEROS, Hero, SuccessBadge } from '@/components/auth/graphics';
import { Cta } from '@/components/auth/controls';

const CY = 400;

export default function ResetDoneScreen() {
  const router = useRouter();
  return (
    <AuthFrame>
      <Hero {...HEROS.confirmation} />
      <SuccessBadge cx={MW / 2} cy={CY} />
      <DText x={MW / 2} y={CY + 92} size={28} weight={700} anchor="middle" accessibilityRole="text">
        Mot de passe modifié
      </DText>
      <DText x={MW / 2} y={CY + 124} size={14} color={C.text2} anchor="middle">
        Votre mot de passe a bien été changé.
      </DText>
      <DText x={MW / 2} y={CY + 144} size={14} color={C.text2} anchor="middle">
        Par sécurité, vous avez été déconnecté
      </DText>
      <DText x={MW / 2} y={CY + 164} size={14} color={C.text2} anchor="middle">
        de tous vos appareils.
      </DText>
      <Cta y={MH - 128} label="Se connecter" onPress={() => router.replace('/(auth)')} />
    </AuthFrame>
  );
}
