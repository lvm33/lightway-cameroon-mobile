import type { Position } from './types';

const RAYON_TERRE_M = 6_371_008.8;
const RAD = Math.PI / 180;

/** Distance orthodromique en mètres. */
export function distanceM(a: Position, b: Position): number {
  const dLat = (b.lat - a.lat) * RAD;
  const dLon = (b.lon - a.lon) * RAD;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * RAYON_TERRE_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Azimut de a vers b, en degrés [0, 360[. */
export function azimut(a: Position, b: Position): number {
  const dLon = (b.lon - a.lon) * RAD;
  const y = Math.sin(dLon) * Math.cos(b.lat * RAD);
  const x =
    Math.cos(a.lat * RAD) * Math.sin(b.lat * RAD) -
    Math.sin(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos(dLon);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}

/** Écart entre deux caps, en degrés [0, 180]. */
export function ecartCap(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export function interpoler(a: Position, b: Position, t: number): Position {
  return { lat: a.lat + (b.lat - a.lat) * t, lon: a.lon + (b.lon - a.lon) * t };
}

export interface ProjectionSegment {
  position: Position;
  ecartM: number;
  /** Fraction du segment, de 0 (a) à 1 (b). */
  t: number;
}

/** Projette p sur le segment [a, b] dans un plan local : exact au décimètre pour des segments routiers. */
export function projeterSurSegment(p: Position, a: Position, b: Position): ProjectionSegment {
  const kx = RAYON_TERRE_M * RAD * Math.cos(p.lat * RAD);
  const ky = RAYON_TERRE_M * RAD;
  const ax = (a.lon - p.lon) * kx;
  const ay = (a.lat - p.lat) * ky;
  const dx = (b.lon - a.lon) * kx;
  const dy = (b.lat - a.lat) * ky;
  const longueur2 = dx * dx + dy * dy;
  const t = longueur2 === 0 ? 0 : Math.min(1, Math.max(0, -(ax * dx + ay * dy) / longueur2));
  return {
    position: interpoler(a, b, t),
    ecartM: Math.hypot(ax + t * dx, ay + t * dy),
    t,
  };
}
