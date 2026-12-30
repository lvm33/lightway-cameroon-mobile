import type { RouteDefinition } from '@/types/navigation';

// Coordonnées approximatives (phase MVP, grands axes) — architecture évolutive.
export const CAMEROON_CENTER = { latitude: 7.3697, longitude: 12.3547 };

export const CITIES = [
  { name: 'Yaoundé', latitude: 3.848, longitude: 11.5021 },
  { name: 'Douala', latitude: 4.0511, longitude: 9.7679 },
  { name: 'Bafoussam', latitude: 5.4778, longitude: 10.4176 },
  { name: 'Bamenda', latitude: 5.9631, longitude: 10.1591 },
  { name: 'Kribi', latitude: 2.9373, longitude: 9.9104 },
  { name: 'Ebolowa', latitude: 2.9, longitude: 11.15 },
  { name: 'Bertoua', latitude: 4.5773, longitude: 13.6846 },
  { name: 'Ngaoundéré', latitude: 7.3167, longitude: 13.5833 },
  { name: 'Garoua', latitude: 9.3014, longitude: 13.3977 },
] as const;

export const MAIN_AXES: { id: string; name: string; points: { latitude: number; longitude: number }[] }[] = [
  {
    id: 'yaounde-douala',
    name: 'Yaoundé – Douala (N3)',
    points: [
      { latitude: 3.848, longitude: 11.5021 },
      { latitude: 3.8667, longitude: 11.3333 },
      { latitude: 3.95, longitude: 10.9 },
      { latitude: 4.0, longitude: 10.6 },
      { latitude: 4.07, longitude: 10.35 },
      { latitude: 4.1, longitude: 10.1 },
      { latitude: 4.0511, longitude: 9.7679 },
    ],
  },
  {
    id: 'yaounde-bafoussam',
    name: 'Yaoundé – Bafoussam (N4)',
    points: [
      { latitude: 3.848, longitude: 11.5021 },
      { latitude: 4.05, longitude: 11.2 },
      { latitude: 4.25, longitude: 10.95 },
      { latitude: 4.75, longitude: 10.7 },
      { latitude: 5.15, longitude: 10.55 },
      { latitude: 5.4778, longitude: 10.4176 },
    ],
  },
  {
    id: 'douala-bafoussam',
    name: 'Douala – Bafoussam (N5)',
    points: [
      { latitude: 4.0511, longitude: 9.7679 },
      { latitude: 4.2, longitude: 9.95 },
      { latitude: 4.55, longitude: 10.05 },
      { latitude: 4.95, longitude: 10.15 },
      { latitude: 5.2, longitude: 10.25 },
      { latitude: 5.4778, longitude: 10.4176 },
    ],
  },
  {
    id: 'yaounde-bertoua',
    name: 'Yaoundé – Bertoua (N10)',
    points: [
      { latitude: 3.848, longitude: 11.5021 },
      { latitude: 4.0, longitude: 11.9 },
      { latitude: 4.15, longitude: 12.4 },
      { latitude: 4.35, longitude: 13.0 },
      { latitude: 4.5773, longitude: 13.6846 },
    ],
  },
  {
    id: 'bafoussam-bamenda',
    name: 'Bafoussam – Bamenda (N6)',
    points: [
      { latitude: 5.4778, longitude: 10.4176 },
      { latitude: 5.7, longitude: 10.3 },
      { latitude: 5.9631, longitude: 10.1591 },
    ],
  },
  {
    id: 'yaounde-ebolowa',
    name: 'Yaoundé – Ebolowa (N2)',
    points: [
      { latitude: 3.848, longitude: 11.5021 },
      { latitude: 3.5, longitude: 11.4 },
      { latitude: 3.2, longitude: 11.25 },
      { latitude: 2.9, longitude: 11.15 },
    ],
  },
  {
    id: 'douala-kribi',
    name: 'Douala – Kribi (N7)',
    points: [
      { latitude: 4.0511, longitude: 9.7679 },
      { latitude: 3.8, longitude: 9.8 },
      { latitude: 3.5, longitude: 9.9 },
      { latitude: 3.2, longitude: 9.95 },
      { latitude: 2.9373, longitude: 9.9104 },
    ],
  },
];

export const DEMO_ROUTES: RouteDefinition[] = [
  {
    id: 'yd-n3',
    name: 'Yaoundé → Douala',
    from: 'Yaoundé',
    to: 'Douala',
    distanceKm: 243,
    typicalMinutes: 210,
    points: [
      { name: 'Yaoundé (Carrefour Elig-Edzoa)', latitude: 3.868, longitude: 11.521, km: 0 },
      { name: 'Sortie Yaoundé / N3', latitude: 3.875, longitude: 11.45, km: 8 },
      { name: 'Boumié', latitude: 3.89, longitude: 11.28, km: 28 },
      { name: 'Edéa - Pont', latitude: 3.8, longitude: 10.13, km: 165 },
      { name: 'Péage Edéa', latitude: 3.799, longitude: 10.12, km: 167 },
      { name: 'Zone travaux PK 180', latitude: 3.85, longitude: 10.02, km: 180 },
      { name: 'Dibamba', latitude: 3.95, longitude: 9.9, km: 205 },
      { name: 'Entrée Douala', latitude: 4.03, longitude: 9.8, km: 235 },
      { name: 'Douala (Bonanjo)', latitude: 4.0511, longitude: 9.7679, km: 243 },
    ],
    maneuvers: [
      { id: 'm1', atKm: 0, coordinate: { latitude: 3.868, longitude: 11.521 }, instruction: 'Démarrez en direction de l’ouest sur la N3', voiceInstruction: 'Démarrez en direction de l’ouest sur la nationale 3, vers Douala.', type: 'depart' },
      { id: 'm2', atKm: 8, coordinate: { latitude: 3.875, longitude: 11.45 }, instruction: 'Continuez sur la N3 (sortie Yaoundé)', voiceInstruction: 'Dans 500 mètres, continuez tout droit sur la nationale 3.', type: 'continue' },
      { id: 'm3', atKm: 165, coordinate: { latitude: 3.8, longitude: 10.13 }, instruction: 'Franchissez le pont d’Edéa, restez sur la N3', voiceInstruction: 'Dans 1 kilomètre, franchissez le pont d’Edéa et restez sur la nationale 3.', type: 'continue' },
      { id: 'm4', atKm: 205, coordinate: { latitude: 3.95, longitude: 9.9 }, instruction: 'Continuez vers Douala par Dibamba', voiceInstruction: 'Continuez tout droit vers Douala.', type: 'continue' },
      { id: 'm5', atKm: 243, coordinate: { latitude: 4.0511, longitude: 9.7679 }, instruction: 'Vous êtes arrivé à Douala (Bonanjo)', voiceInstruction: 'Vous êtes arrivé à destination, à Douala Bonanjo.', type: 'arrive' },
    ],
    events: [
      { id: 'e-peage-edea', type: 'peage', label: 'Péage', description: 'Péage d’Edéa', coordinate: { latitude: 3.799, longitude: 10.12 }, km: 167 },
      { id: 'e-travaux-180', type: 'travaux', label: 'Travaux', description: 'Zone de travaux PK 180 — ralentissez', coordinate: { latitude: 3.85, longitude: 10.02 }, km: 180 },
      { id: 'e-danger-dibamba', type: 'danger', label: 'Zone de vigilance', description: 'Zone accidentogène signalée (Dibamba)', coordinate: { latitude: 3.95, longitude: 9.9 }, km: 205 },
    ],
  },
  {
    id: 'yb-n4',
    name: 'Yaoundé → Bafoussam',
    from: 'Yaoundé',
    to: 'Bafoussam',
    distanceKm: 285,
    typicalMinutes: 270,
    points: [
      { name: 'Yaoundé', latitude: 3.848, longitude: 11.5021, km: 0 },
      { name: 'Obala', latitude: 4.1667, longitude: 11.5333, km: 40 },
      { name: 'Bafia', latitude: 4.75, longitude: 11.2333, km: 130 },
      { name: 'Bangangté', latitude: 5.1408, longitude: 10.5253, km: 240 },
      { name: 'Bafoussam', latitude: 5.4778, longitude: 10.4176, km: 285 },
    ],
    maneuvers: [
      { id: 'b1', atKm: 0, coordinate: { latitude: 3.848, longitude: 11.5021 }, instruction: 'Démarrez vers le nord sur la N4', voiceInstruction: 'Démarrez vers le nord sur la nationale 4, direction Bafoussam.', type: 'depart' },
      { id: 'b2', atKm: 130, coordinate: { latitude: 4.75, longitude: 11.2333 }, instruction: 'Continuez sur la N4 à Bafia', voiceInstruction: 'Continuez tout droit sur la nationale 4.', type: 'continue' },
      { id: 'b3', atKm: 285, coordinate: { latitude: 5.4778, longitude: 10.4176 }, instruction: 'Vous êtes arrivé à Bafoussam', voiceInstruction: 'Vous êtes arrivé à destination, à Bafoussam.', type: 'arrive' },
    ],
    events: [
      { id: 'b-peage', type: 'peage', label: 'Péage', description: 'Point de péage (axe N4)', coordinate: { latitude: 4.55, longitude: 11.35 }, km: 95 },
      { id: 'b-ecole', type: 'zone_ecole', label: 'Zone scolaire', description: 'Zone scolaire — réduisez votre vitesse', coordinate: { latitude: 5.1408, longitude: 10.5253 }, km: 240 },
    ],
  },
];

export function getRouteById(id: string): RouteDefinition | undefined {
  return DEMO_ROUTES.find((r) => r.id === id);
}
