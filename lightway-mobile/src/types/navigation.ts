export interface LatLng {
  latitude: number;
  longitude: number;
}

export type GpsStatus = 'idle' | 'searching' | 'ready' | 'degraded' | 'lost' | 'denied';

export interface RoadEvent {
  id: string;
  type:
    | 'peage'
    | 'controle'
    | 'accident'
    | 'travaux'
    | 'danger'
    | 'zone_ecole'
    | 'station_service';
  label: string;
  description: string;
  coordinate: LatLng;
  km: number; // position along route, from start
}

export interface RoutePoint extends LatLng {
  name: string;
  km?: number;
}

export interface Maneuver {
  id: string;
  atKm: number;
  coordinate: LatLng;
  instruction: string;
  voiceInstruction: string;
  type: 'depart' | 'continue' | 'turn-left' | 'turn-right' | 'arrive' | 'waypoint';
}

export interface RouteDefinition {
  id: string;
  name: string;
  from: string;
  to: string;
  distanceKm: number;
  typicalMinutes: number;
  points: RoutePoint[]; // polyline including start/end
  maneuvers: Maneuver[];
  events: RoadEvent[];
}

export interface NavigationProgress {
  routeId: string;
  distanceRemainingKm: number;
  etaMinutes: number;
  nextManeuver: Maneuver | null;
  nextManeuverDistanceM: number | null;
  nextEvent: RoadEvent | null;
  nextEventDistanceM: number | null;
  offRouteMeters: number;
  isOffRoute: boolean;
  completed: boolean;
}

export interface VehiclePosition extends LatLng {
  heading: number; // degrees, 0 = north
  speedKmh: number;
  accuracyM: number | null;
  timestamp: number;
  source: 'gps' | 'simulator' | 'estimated';
}
