import type { Place } from './conduiteApi';
import { renameSavedPlace, upsertSavedPlace, removeSavedPlace, type SavedPlace } from '@/utils/favorites';

const FAVORITES_KEY = 'lightway_saved_places';

export async function getFavorites(): Promise<SavedPlace[]> {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedPlace) : [];
  } catch {
    return [];
  }
}

export async function addFavorite(place: Place, label: string): Promise<SavedPlace[]> {
  return write(upsertSavedPlace(await getFavorites(), place, label));
}

export async function renameFavorite(id: string, label: string): Promise<SavedPlace[]> {
  return write(renameSavedPlace(await getFavorites(), id, label));
}

export async function deleteFavorite(id: string): Promise<SavedPlace[]> {
  return write(removeSavedPlace(await getFavorites(), id));
}

async function write(favorites: SavedPlace[]): Promise<SavedPlace[]> {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // Le navigateur refuse le stockage local ; la liste reste disponible en mémoire dans l'écran.
  }
  return favorites;
}

function isSavedPlace(value: unknown): value is SavedPlace {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<SavedPlace>;
  return typeof item.id === 'string' && typeof item.name === 'string' &&
    typeof item.address === 'string' && Number.isFinite(item.latitude) &&
    Number.isFinite(item.longitude);
}