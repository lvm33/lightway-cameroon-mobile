import React from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

import { colors } from '@/constants/tokens';
import { useDesignScale } from '@/hooks/useDesignScale';

const TABS = [
  {
    label: 'Accueil',
    href: '/(app)',
    pathname: '/',
    icon: require('@/assets/images/icons/nav-home.svg'),
  },
  {
    label: 'Réglages',
    href: '/(app)/settings',
    pathname: '/settings',
    icon: require('@/assets/images/icons/nav-sliders.svg'),
  },
  {
    label: 'Zones hors connexion',
    href: '/(app)/coming-soon',
    pathname: '/coming-soon',
    icon: require('@/assets/images/icons/nav-cloud.svg'),
  },
  {
    label: 'Profil',
    href: '/(app)/profile',
    pathname: '/profile',
    icon: require('@/assets/images/icons/nav-user.svg'),
  },
] as const;

export function BottomNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const scale = useDesignScale();
  const styles = React.useMemo(() => createStyles(scale), [scale]);

  return (
    <View style={styles.nav}>
      {TABS.map((tab) => {
        const active = pathname === tab.pathname;
        return (
          <Pressable
            key={tab.href}
            onPress={() => router.navigate(tab.href)}
            style={[styles.tab, active && styles.tabActive]}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
          >
            <Image
              source={tab.icon}
              style={styles.icon}
              contentFit="contain"
              tintColor={active ? colors.black : '#777777'}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(scale: number) {
  return StyleSheet.create({
    nav: {
      position: 'absolute',
      left: 13 * scale,
      top: 601 * scale,
      width: 280 * scale,
      height: 56 * scale,
      borderRadius: 28 * scale,
      borderWidth: 1 * scale,
      paddingHorizontal: 8 * scale,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#171717',
      borderColor: '#262626',
    },
    // Les onglets inactifs se partagent la place laissée par la pastille de l'onglet actif.
    tab: {
      flex: 1,
      height: 40 * scale,
      borderRadius: 20 * scale,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabActive: {
      flex: 0,
      flexBasis: 90 * scale,
      backgroundColor: colors.orange,
    },
    icon: {
      width: 20 * scale,
      height: 20 * scale,
    },
  });
}
