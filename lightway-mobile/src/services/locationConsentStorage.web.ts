export type LocationChoice = 'unknown' | 'accepted' | 'refused';
const KEY = 'lightway_location_consent';

export async function getLocationChoice(): Promise<LocationChoice> {
  try {
    const value = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);
    return value === 'accepted' || value === 'refused' ? value : 'unknown';
  } catch {
    return 'unknown';
  }
}

export async function saveLocationChoice(value: LocationChoice): Promise<void> {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value === 'unknown') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch {
    // Sans stockage local, la position reste désactivée après redémarrage.
  }
}