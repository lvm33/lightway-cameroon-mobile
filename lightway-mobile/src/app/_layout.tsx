import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { View } from 'react-native';

import { BrandSplash } from '@/components/auth/BrandSplash';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { NavigationProvider } from '@/context/NavigationContext';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isReady, isAuthenticated, isGuest } = useAuth();
  const hasSession = isAuthenticated || isGuest;

  return (
    <View style={{ flex: 1, backgroundColor: '#000000' }}>
      {/* Tant que la session enregistrée n'est pas relue, seul l'écran de démarrage s'affiche :
          sinon la connexion apparaîtrait un instant avant la redirection vers (app). */}
      {isReady ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#000000' } }}>
          <Stack.Protected guard={hasSession}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>

          <Stack.Protected guard={!hasSession}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>

          <Stack.Screen name="explore" />
        </Stack>
      ) : null}
      <BrandSplash ready={isReady} />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });
  const fontsReady = fontsLoaded || Boolean(fontError);

  // Le splash natif reste affiché jusqu'au chargement des polices ; BrandSplash prend le relais.
  return (
    <AuthProvider>
      {fontsReady ? (
        <NavigationProvider>
          <RootNavigator />
        </NavigationProvider>
      ) : null}
    </AuthProvider>
  );
}
