import * as SecureStore from 'expo-secure-store';
import type { Place } from './conduiteApi';
import { renameSavedPlace, upsertSavedPlace, removeSavedPlace, type SavedPlace } from '@/utils/favorites';

const FAVORITES_KEY = 'lightway_saved_places';

export async function getFavorites(): Promise<SavedPlace[]> {
  const raw = await SecureStore.getItemAsync(FAVORITES_KEY);
  return parseFavorites(raw);
}

export async function addFavorite(place: Place, label: string): Promise<SavedPlace[]> {
  const current = await getFavorites();
  const next = upsertSavedPlace(current, place, label);
  await SecureStore.setItemAsync(FAVORITES_KEY, JSON.stringify(next));
  return next;
}

export async function renameFavorite(id: string, label: string): Promise<SavedPlace[]> {
  const current = await getFavorites();
  const next = renameSavedPlace(current, id, label);
  await SecureStore.setItemAsync(FAVORITES_KEY, JSON.stringify(next));
  return next;
}

export async function deleteFavorite(id: string): Promise<SavedPlace[]> {
  const current = await getFavorites();
  const next = removeSavedPlace(current, id);
  await SecureStore.setItemAsync(FAVORITES_KEY, JSON.stringify(next));
  return next;
}

function parseFavorites(raw: string | null): SavedPlace[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedPlace);
  } catch {
    return [];
  }
}

function isSavedPlace(value: unknown): value is SavedPlace {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<SavedPlace>;
  return typeof item.id === 'string' && typeof item.name === 'string' &&
    typeof item.address === 'string' && Number.isFinite(item.latitude) &&
    Number.isFinite(item.longitude);
}