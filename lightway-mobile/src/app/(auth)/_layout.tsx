import { Stack } from 'expo-router';

/** Parcours d'authentification : écrans sombres, sans en-tête natif. */
export default function AuthGroupLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#000000' }, animation: 'fade' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="register" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="reset-done" />
    </Stack>
  );
}
