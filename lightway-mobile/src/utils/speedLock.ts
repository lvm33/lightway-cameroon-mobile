export const SPEED_LOCK_THRESHOLD_KMH = 10;

export function shouldLockSearch(speedKmh: number | null): boolean {
  return speedKmh !== null && speedKmh > SPEED_LOCK_THRESHOLD_KMH;
}