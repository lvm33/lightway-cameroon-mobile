import type { LatLng, Maneuver, NavigationProgress, RoadEvent, RouteDefinition } from '@/types/navigation';
import {
  bearingDeg,
  cumulativeKm,
  distanceToPolylineMeters,
  haversineMeters,
  remainingDistanceMeters,
} from '@/utils/geo';

export const OFF_ROUTE_THRESHOLD_M = 120;

export function buildRoutePolyline(route: RouteDefinition): LatLng[] {
  return route.points.map((p) => ({ latitude: p.latitude, longitude: p.longitude }));
}

export function routeCumulativeKm(route: RouteDefinition): number[] {
  return cumulativeKm(buildRoutePolyline(route));
}

export function projectProgressKm(route: RouteDefinition, position: LatLng): number {
  const poly = buildRoutePolyline(route);
  const cum = routeCumulativeKm(route);
  const closest = distanceToPolylineMeters(position, poly);
  const segStart = cum[closest.segmentIndex] ?? 0;
  const segEnd = cum[closest.segmentIndex + 1] ?? segStart;
  // approximate t by distance ratio on segment
  const segLenM = haversineMeters(poly[closest.segmentIndex], poly[Math.min(closest.segmentIndex + 1, poly.length - 1)]);
  const t = segLenM <= 0 ? 0 : Math.max(0, Math.min(1, haversineMeters(poly[closest.segmentIndex], closest.snapped) / segLenM));
  return segStart + (segEnd - segStart) * t;
}

function nextByKm<T extends { atKm?: number; km?: number }>(items: T[], progressKm: number, key: 'atKm' | 'km'): T | null {
  const sorted = [...items].sort((a, b) => (a[key] ?? 0) - (b[key] ?? 0));
  for (const item of sorted) {
    if ((item[key] ?? 0) >= progressKm - 0.05) return item;
  }
  return null;
}

export function computeProgress(
  route: RouteDefinition,
  position: LatLng,
  speedKmh: number,
): NavigationProgress {
  const poly = buildRoutePolyline(route);
  const off = distanceToPolylineMeters(position, poly);
  const progressKm = projectProgressKm(route, position);
  const remainingKm = Math.max(0, route.distanceKm - progressKm);
  const effectiveSpeed = speedKmh > 5 ? speedKmh : Math.max(30, route.distanceKm / (route.typicalMinutes / 60));
  const etaMinutes = (remainingKm / effectiveSpeed) * 60;

  const nextManeuver = nextByKm(route.maneuvers, progressKm, 'atKm') as Maneuver | null;
  const nextEvent = nextByKm(route.events, progressKm, 'km') as RoadEvent | null;

  const nextManeuverDistanceM = nextManeuver ? Math.max(0, (nextManeuver.atKm - progressKm) * 1000) : null;
  const nextEventDistanceM = nextEvent ? Math.max(0, (nextEvent.km - progressKm) * 1000) : null;

  return {
    routeId: route.id,
    distanceRemainingKm: remainingKm,
    etaMinutes,
    nextManeuver,
    nextManeuverDistanceM,
    nextEvent,
    nextEventDistanceM,
    offRouteMeters: off.distanceM,
    isOffRoute: off.distanceM > OFF_ROUTE_THRESHOLD_M,
    completed: remainingKm < 0.05,
  };
}

export function computeBearingAlongRoute(route: RouteDefinition, position: LatLng): number {
  const poly = buildRoutePolyline(route);
  if (poly.length < 2) return 0;
  const closest = distanceToPolylineMeters(position, poly);
  const a = poly[closest.segmentIndex];
  const b = poly[Math.min(closest.segmentIndex + 1, poly.length - 1)];
  return bearingDeg(a, b);
}

export function distanceAlongRouteMeters(route: RouteDefinition, position: LatLng): number {
  return projectProgressKm(route, position) * 1000;
}

export function remainingFromPosition(route: RouteDefinition, position: LatLng): number {
  return remainingDistanceMeters(position, buildRoutePolyline(route));
}
