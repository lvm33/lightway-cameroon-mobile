import type { NavigationProgress, RoadEvent } from '@/types/navigation';

export type AlertKind = 'maneuver' | 'event';

export interface SpokenAlert {
  key: string;
  kind: AlertKind;
  text: string;
  distanceM: number;
}

// Seuils du cahier des charges (§2, §3) : 1000m / 500m / proximité.
const MANEUVER_THRESHOLDS = [1000, 500, 120];
const EVENT_THRESHOLDS = [1000, 500, 150];

function thresholdLabel(meters: number): string {
  if (meters >= 1000) return 'dans 1 kilomètre';
  if (meters >= 500) return 'dans 500 mètres';
  return 'à proximité';
}



function shouldFire(distanceM: number, threshold: number): boolean {
  // fenêtre de déclenchement : quand on entre dans le seuil (avec marge)
  const window = threshold >= 1000 ? 140 : threshold >= 500 ? 90 : 60;
  return distanceM <= threshold && distanceM >= Math.max(0, threshold - window);
}

export function buildManeuverAlert(progress: NavigationProgress, spoken: Set<string>): SpokenAlert | null {
  const m = progress.nextManeuver;
  const d = progress.nextManeuverDistanceM;
  if (!m || d == null) return null;
  if (m.type === 'depart') return null;
  const threshold = [...MANEUVER_THRESHOLDS].reverse().find((t) => shouldFire(d, t));
  if (!threshold) return null;
  const key = `m:${m.id}:${threshold}`;
  if (spoken.has(key)) return null;
  const prefix = threshold <= 150 ? '' : `${thresholdLabel(threshold)}, `;
  const text = m.type === 'arrive'
    ? `Vous arrivez ${thresholdLabel(threshold)}. ${m.voiceInstruction}`
    : `${prefix}${m.voiceInstruction}`;
  return { key, kind: 'maneuver', text, distanceM: d };
}

export function buildEventAlert(progress: NavigationProgress, spoken: Set<string>): SpokenAlert | null {
  const e: RoadEvent | null = progress.nextEvent;
  const d = progress.nextEventDistanceM;
  if (!e || d == null) return null;
  const threshold = [...EVENT_THRESHOLDS].reverse().find((t) => shouldFire(d, t));
  if (!threshold) return null;
  const key = `e:${e.id}:${threshold}`;
  if (spoken.has(key)) return null;
  const text = `${e.label} ${thresholdLabel(threshold)}. ${e.description}.`;
  return { key, kind: 'event', text, distanceM: d };
}

export function nextSpokenAlert(progress: NavigationProgress, spoken: Set<string>): SpokenAlert | null {
  // Priorité sécurité/événement puis manœuvre (évite de manquer un péage).
  const event = buildEventAlert(progress, spoken);
  if (event) return event;
  return buildManeuverAlert(progress, spoken);
}
