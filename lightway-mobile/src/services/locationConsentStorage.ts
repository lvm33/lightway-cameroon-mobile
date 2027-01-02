import * as SecureStore from 'expo-secure-store';

const KEY = 'lightway_location_consent';
export type LocationChoice = 'unknown' | 'accepted' | 'refused';

export async function getLocationChoice(): Promise<LocationChoice> {
  const value = await SecureStore.getItemAsync(KEY);
  return value === 'accepted' || value === 'refused' ? value : 'unknown';
}

export async function saveLocationChoice(value: LocationChoice): Promise<void> {
  if (value === 'unknown') await SecureStore.deleteItemAsync(KEY);
  else await SecureStore.setItemAsync(KEY, value);
}