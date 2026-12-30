import { Stack } from 'expo-router';

export default function AppGroupLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#000000' }, animation: 'fade' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="navigation" />
      <Stack.Screen name="simulator" />
      <Stack.Screen name="coming-soon" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}