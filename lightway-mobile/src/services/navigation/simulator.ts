import type { LatLng, RouteDefinition, VehiclePosition } from '@/types/navigation';
import { bearingDeg, haversineMeters, moveByBearing } from '@/utils/geo';

export interface SimulatorState {
  route: RouteDefinition;
  segmentIndex: number;
  offsetM: number; // distance into current segment
  speedKmh: number;
  playing: boolean;
}

export function createSimulatorState(route: RouteDefinition, speedKmh = 70): SimulatorState {
  return { route, segmentIndex: 0, offsetM: 0, speedKmh, playing: false };
}

function polyline(route: RouteDefinition): LatLng[] {
  return route.points.map((p) => ({ latitude: p.latitude, longitude: p.longitude }));
}

export function simulatorPosition(state: SimulatorState): VehiclePosition {
  const pts = polyline(state.route);
  const i = Math.min(state.segmentIndex, pts.length - 2);
  const a = pts[i];
  const b = pts[i + 1] ?? a;
  const segLen = Math.max(1, haversineMeters(a, b));
  const t = Math.max(0, Math.min(1, state.offsetM / segLen));
  const heading = bearingDeg(a, b);
  const coord = moveByBearing(a, haversineMeters(a, b) * t, heading);
  return {
    ...coord,
    heading,
    speedKmh: state.playing ? state.speedKmh : 0,
    accuracyM: 5,
    timestamp: Date.now(),
    source: 'simulator',
  };
}

export function advanceSimulator(state: SimulatorState, dtSeconds: number): SimulatorState {
  if (!state.playing) return state;
  const pts = polyline(state.route);
  let segmentIndex = state.segmentIndex;
  let offsetM = state.offsetM + (state.speedKmh * 1000 * dtSeconds) / 3600;

  while (segmentIndex < pts.length - 2) {
    const segLen = haversineMeters(pts[segmentIndex], pts[segmentIndex + 1]);
    if (offsetM <= segLen || segLen <= 0) break;
    offsetM -= segLen;
    segmentIndex += 1;
  }

  const lastSeg = Math.max(0, pts.length - 2);
  if (segmentIndex >= lastSeg) {
    const segLen = haversineMeters(pts[lastSeg], pts[lastSeg + 1]);
    if (offsetM >= segLen) {
      return { ...state, segmentIndex: lastSeg, offsetM: segLen, playing: false };
    }
  }

  return { ...state, segmentIndex, offsetM };
}

export function restartSimulator(state: SimulatorState): SimulatorState {
  return { ...state, segmentIndex: 0, offsetM: 0, playing: true };
}

export function setSimulatorSpeed(state: SimulatorState, speedKmh: number): SimulatorState {
  return { ...state, speedKmh };
}

export function setSimulatorPlaying(state: SimulatorState, playing: boolean): SimulatorState {
  return { ...state, playing };
}

export function progressPercent(state: SimulatorState): number {
  const pts = polyline(state.route);
  let total = 0;
  let done = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const len = haversineMeters(pts[i], pts[i + 1]);
    total += len;
    if (i < state.segmentIndex) done += len;
    else if (i === state.segmentIndex) done += Math.min(state.offsetM, len);
  }
  return total <= 0 ? 0 : Math.max(0, Math.min(100, (done / total) * 100));
}
