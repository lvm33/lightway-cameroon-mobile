import type { LatLng } from '@/types/navigation';

const EARTH_RADIUS_M = 6_371_000;

export function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function bearingDeg(from: LatLng, to: LatLng): number {
  const lat1 = toRad(from.latitude);
  const lat2 = toRad(to.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function moveByBearing(from: LatLng, distanceM: number, bearing: number): LatLng {
  const angDist = distanceM / EARTH_RADIUS_M;
  const br = toRad(bearing);
  const lat1 = toRad(from.latitude);
  const lon1 = toRad(from.longitude);
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angDist) + Math.cos(lat1) * Math.sin(angDist) * Math.cos(br),
  );
  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(br) * Math.sin(angDist) * Math.cos(lat1),
      Math.cos(angDist) - Math.sin(lat1) * Math.sin(lat2),
    );
  return { latitude: toDeg(lat2), longitude: toDeg(lon2) };
}

/** Project a lat/lng into a local planar approximation (meters) around a reference. */
function projectLocal(point: LatLng, ref: LatLng) {
  const lat = toRad(ref.latitude);
  return {
    x: toRad(point.longitude - ref.longitude) * EARTH_RADIUS_M * Math.cos(lat),
    y: toRad(point.latitude - ref.latitude) * EARTH_RADIUS_M,
  };
}

export function closestPointOnSegment(
  point: LatLng,
  a: LatLng,
  b: LatLng,
): { point: LatLng; distanceM: number; t: number } {
  const ref = a;
  const p = projectLocal(point, ref);
  const pa = { x: 0, y: 0 };
  const pb = projectLocal(b, ref);
  const abx = pb.x - pa.x;
  const aby = pb.y - pa.y;
  const ab2 = abx * abx + aby * aby;
  const t = ab2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - pa.x) * abx + (p.y - pa.y) * aby) / ab2));
  const proj = { x: pa.x + abx * t, y: pa.y + aby * t };
  // convert back
  const lat = ref.latitude + toDeg(proj.y / EARTH_RADIUS_M);
  const lon =
    ref.longitude + toDeg(proj.x / (EARTH_RADIUS_M * Math.cos(toRad(ref.latitude))));
  const snapped = { latitude: lat, longitude: lon };
  return { point: snapped, distanceM: haversineMeters(point, snapped), t };
}

export function distanceToPolylineMeters(point: LatLng, polyline: LatLng[]): { distanceM: number; segmentIndex: number; snapped: LatLng } {
  if (polyline.length === 0) return { distanceM: Infinity, segmentIndex: 0, snapped: point };
  if (polyline.length === 1) {
    return { distanceM: haversineMeters(point, polyline[0]), segmentIndex: 0, snapped: polyline[0] };
  }
  let best = { distanceM: Infinity, segmentIndex: 0, snapped: polyline[0] };
  for (let i = 0; i < polyline.length - 1; i++) {
    const hit = closestPointOnSegment(point, polyline[i], polyline[i + 1]);
    if (hit.distanceM < best.distanceM) {
      best = { distanceM: hit.distanceM, segmentIndex: i, snapped: hit.point };
    }
  }
  return best;
}

export function polylineLengthMeters(points: LatLng[]): number {
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) total += haversineMeters(points[i], points[i + 1]);
  return total;
}

export function remainingDistanceMeters(position: LatLng, route: LatLng[]): number {
  if (route.length < 2) return 0;
  const closest = distanceToPolylineMeters(position, route);
  let remaining = haversineMeters(closest.snapped, route[closest.segmentIndex + 1]);
  for (let i = closest.segmentIndex + 1; i < route.length - 1; i++) {
    remaining += haversineMeters(route[i], route[i + 1]);
  }
  return remaining;
}

export function cumulativeKm(points: LatLng[]): number[] {
  const out: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    out.push(out[i - 1] + haversineMeters(points[i - 1], points[i]) / 1000);
  }
  return out;
}

export function formatDistanceMeters(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  if (meters >= 100) return `${Math.round(meters / 10) * 10} m`;
  return `${Math.round(meters)} m`;
}

export function formatDurationMinutes(minutes: number): string {
  const rounded = Math.max(0, Math.round(minutes));
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  if (h <= 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, '0')} min`;
}

export function bearingToCardinal(bearing: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return dirs[Math.round(bearing / 45) % 8];
}
