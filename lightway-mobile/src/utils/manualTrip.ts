export type ManualTrip = { origin: string; destination: string };

export function createManualTrip(origin: string, destination: string): ManualTrip | null {
  const cleanOrigin = origin.trim();
  const cleanDestination = destination.trim();
  if (!cleanOrigin || !cleanDestination) return null;
  return { origin: cleanOrigin, destination: cleanDestination };
}
