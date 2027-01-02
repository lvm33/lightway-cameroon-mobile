import React, { useCallback, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { BottomNavBar } from '@/components/BottomNavBar';
import { BrandLogo } from '@/components/BrandLogo';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '@/constants/design';
import { colors } from '@/constants/tokens';
import { useAuth } from '@/context/AuthContext';
import { useDesignScale } from '@/hooks/useDesignScale';
import { getFavorites } from '@/services/favoritesStorage';
import type { SavedPlace } from '@/utils/favorites';

export default function AppHomeScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const scale = useDesignScale();
  const [favorites, setFavorites] = useState<SavedPlace[]>([]);
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  useFocusEffect(useCallback(() => {
    void getFavorites().then(setFavorites);
  }, []));

  const openFavorite = (item: SavedPlace) => router.push({
    pathname: '/(app)/location',
    params: {
      destinationId: item.id,
      destinationName: item.name,
      destinationAddress: item.address,
      destinationLat: String(item.latitude),
      destinationLon: String(item.longitude),
    },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.frame}>
          <View style={[styles.logoSlot, { left: 20 * scale, top: 42 * scale }]}><BrandLogo scale={scale} /></View>
          <Text style={[styles.title, { left: 20 * scale, top: 100 * scale, fontSize: 25 * scale, lineHeight: 30 * scale }]}>Accueil</Text>
          <Text numberOfLines={1} style={[styles.subtitle, { left: 20 * scale, top: 138 * scale, width: (DESIGN_WIDTH - 40) * scale, fontSize: 11.8 * scale, lineHeight: 20 * scale }]}>Carte, navigation et alertes restent accessibles.</Text>
          <Text style={[styles.favoriteHeading, { left: 20 * scale, top: 174 * scale, fontSize: 15 * scale }]}>Favoris</Text>
          {favorites.length === 0 ? (
            <Text numberOfLines={1} style={[styles.favoriteEmpty, { left: 20 * scale, top: 199 * scale, width: 266 * scale, fontSize: 12 * scale }]}>Enregistrez Maison ou Bureau pour les retrouver ici.</Text>
          ) : favorites.slice(0, 2).map((item, index) => (
            <Pressable key={item.id} accessibilityRole="button" onPress={() => openFavorite(item)} style={[styles.favoriteShortcut, { left: 20 * scale, top: (198 + index * 32) * scale, width: 266 * scale, minHeight: 28 * scale }]}>
              <Text numberOfLines={1} style={[styles.favoriteName, { fontSize: 13 * scale }]}>{item.name}</Text>
              <Text numberOfLines={1} style={[styles.favoriteAddress, { fontSize: 10 * scale }]}>{item.address}</Text>
            </Pressable>
          ))}
          <AppButton title="Préparer un trajet" onPress={() => router.push('/(app)/location')} scale={scale} style={[styles.button, { left: 20 * scale, top: 276 * scale, width: 266 * scale, height: 47 * scale, borderRadius: 24 * scale }]} />
          <AppButton title="Gérer mes favoris" onPress={() => router.push('/(app)/favorites')} variant="darkSurface" scale={scale} style={[styles.button, { left: 20 * scale, top: 333 * scale, width: 266 * scale, height: 47 * scale, borderRadius: 24 * scale }]} />
          <AppButton title="Se déconnecter" onPress={() => void logout()} variant="darkSurface" scale={scale} style={[styles.button, { left: 20 * scale, top: 390 * scale, width: 266 * scale, height: 47 * scale, borderRadius: 24 * scale }]} />
          <BottomNavBar />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.black },
    scrollContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.black },
    frame: { width: DESIGN_WIDTH * scale, height: DESIGN_HEIGHT * scale, backgroundColor: colors.black, overflow: 'hidden' },
    logoSlot: { position: 'absolute' },
    title: { position: 'absolute', fontFamily: 'Outfit_800ExtraBold', color: colors.white },
    subtitle: { position: 'absolute', fontFamily: 'Outfit_400Regular', color: '#A3A3A3', includeFontPadding: false },
    favoriteHeading: { position: 'absolute', fontFamily: 'Outfit_700Bold', color: colors.white },
    favoriteEmpty: { position: 'absolute', fontFamily: 'Outfit_400Regular', color: '#A3A3A3' },
    favoriteShortcut: { position: 'absolute', justifyContent: 'center', paddingHorizontal: 10 * scale, paddingVertical: 3 * scale, borderLeftWidth: 2 * scale, borderLeftColor: colors.orange },
    favoriteName: { fontFamily: 'Outfit_600SemiBold', color: colors.white },
    favoriteAddress: { fontFamily: 'Outfit_400Regular', color: '#888' },
    button: { position: 'absolute' },
  });
}