import type { Place } from '@/services/conduiteApi';

export type SavedPlace = Place & { name: string };

export function upsertSavedPlace(favorites: SavedPlace[], place: Place, label: string): SavedPlace[] {
  const cleanLabel = label.trim();
  if (!cleanLabel) return favorites;
  const saved = { ...place, name: cleanLabel };
  const existingIndex = favorites.findIndex((item) => item.id === place.id);
  if (existingIndex < 0) return [saved, ...favorites];
  return favorites.map((item, index) => index === existingIndex ? saved : item);
}

export function renameSavedPlace(favorites: SavedPlace[], id: string, label: string): SavedPlace[] {
  const cleanLabel = label.trim();
  if (!cleanLabel) return favorites;
  return favorites.map((item) => item.id === id ? { ...item, name: cleanLabel } : item);
}

export function removeSavedPlace(favorites: SavedPlace[], id: string): SavedPlace[] {
  return favorites.filter((item) => item.id !== id);
}