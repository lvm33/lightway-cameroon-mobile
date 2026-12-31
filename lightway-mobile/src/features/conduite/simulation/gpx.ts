import type { Position } from '../domaine/types';

export interface PointGpx extends Position {
  /** Horodatage en millisecondes. */
  tempsMs: number;
}

/** Lit les points horodatés d'un fichier GPX 1.1 (enregistré sur la route ou calculé). */
export function lireGpx(texte: string): PointGpx[] {
  const points: PointGpx[] = [];
  for (const [, attributs, corps] of texte.matchAll(/<trkpt\b([^>]*)>([\s\S]*?)<\/trkpt>/g)) {
    const lat = Number(/\blat="([^"]+)"/.exec(attributs)?.[1]);
    const lon = Number(/\blon="([^"]+)"/.exec(attributs)?.[1]);
    const tempsMs = Date.parse(/<time>([^<]+)<\/time>/.exec(corps)?.[1] ?? '');
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(tempsMs)) continue;
    // Un GPX réel peut répéter un horodatage : la vitesse serait infinie.
    if (points.length && tempsMs <= points[points.length - 1].tempsMs) continue;
    points.push({ lat, lon, tempsMs });
  }
  if (points.length < 2) throw new Error('GPX sans points horodatés');
  return points;
}
