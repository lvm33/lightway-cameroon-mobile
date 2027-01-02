import { Stack } from 'expo-router';

export default function AppGroupLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="coming-soon" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="location" />
      <Stack.Screen name="favorites" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}
