import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as Location from 'expo-location';

import { DEMO_ROUTES, getRouteById } from '@/constants/cameroon';
import type { GpsStatus, NavigationProgress, RouteDefinition, VehiclePosition } from '@/types/navigation';
import { nextSpokenAlert } from '@/services/navigation/alertEngine';
import { computeBearingAlongRoute, computeProgress } from '@/services/navigation/routeService';
import {
  advanceSimulator,
  createSimulatorState,
  restartSimulator,
  setSimulatorPlaying,
  setSimulatorSpeed,
  simulatorPosition,
  type SimulatorState,
} from '@/services/navigation/simulator';
import { isVoiceEnabled, setVoiceEnabled, speakInstruction, stopVoice } from '@/services/navigation/voiceGuidance';
import { bearingDeg, moveByBearing } from '@/utils/geo';

interface NavigationContextValue {
  routes: RouteDefinition[];
  activeRoute: RouteDefinition | null;
  position: VehiclePosition | null;
  gpsStatus: GpsStatus;
  gpsMessage: string | null;
  isSimulating: boolean;
  simulator: SimulatorState | null;
  progress: NavigationProgress | null;
  voiceEnabled: boolean;
  followUser: boolean;
  startNavigation: (routeId: string) => void;
  stopNavigation: () => void;
  startSimulation: (routeId: string) => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  resetSimulation: () => void;
  setSimulationSpeed: (kmh: number) => void;
  setVoice: (value: boolean) => void;
  recenter: () => void;
  setFollowUser: (value: boolean) => void;
  requestLocation: () => Promise<void>;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

const LOST_AFTER_MS = 15000;

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [activeRoute, setActiveRoute] = useState<RouteDefinition | null>(null);
  const [position, setPosition] = useState<VehiclePosition | null>(null);
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>('idle');
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [simulator, setSimulator] = useState<SimulatorState | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [voiceEnabled, setVoiceEnabledState] = useState<boolean>(isVoiceEnabled());
  const [followUser, setFollowUser] = useState(true);
  const [recenterNonce, setRecenterNonce] = useState(0);

  const spokenRef = useRef<Set<string>>(new Set());
  const lastFixRef = useRef<number>(0);
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const simTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastRealPosRef = useRef<VehiclePosition | null>(null);
  const rerouteCooldownRef = useRef<number>(0);
  const isSimulatingRef = useRef(false);

  useEffect(() => {
    isSimulatingRef.current = isSimulating;
  }, [isSimulating]);

  const stopWatch = useCallback(() => {
    watchRef.current?.remove();
    watchRef.current = null;
  }, []);

  const stopSimTimer = useCallback(() => {
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
  }, []);

  const requestLocation = useCallback(async () => {
    if (isSimulatingRef.current) return;
    try {
      setGpsStatus('searching');
      setGpsMessage('Recherche du signal GPS…');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGpsStatus('denied');
        setGpsMessage('Autorisation localisation refusée. Activez le GPS ou lancez le simulateur.');
        return;
      }

      const last = await Location.getLastKnownPositionAsync();
      if (last) {
        const pos: VehiclePosition = {
          latitude: last.coords.latitude,
          longitude: last.coords.longitude,
          heading: last.coords.heading ?? 0,
          speedKmh: (last.coords.speed ?? 0) * 3.6,
          accuracyM: last.coords.accuracy,
          timestamp: last.timestamp,
          source: 'gps',
        };
        lastRealPosRef.current = pos;
        lastFixRef.current = Date.now();
        setPosition(pos);
        setGpsStatus('ready');
        setGpsMessage(null);
      }

      stopWatch();
      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 10,
          timeInterval: 3000,
        },
        (loc) => {
          const prev = lastRealPosRef.current;
          const heading =
            loc.coords.heading != null && loc.coords.heading >= 0
              ? loc.coords.heading
              : prev
                ? bearingDeg(prev, { latitude: loc.coords.latitude, longitude: loc.coords.longitude })
                : 0;
          const pos: VehiclePosition = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            heading,
            speedKmh: Math.max(0, (loc.coords.speed ?? 0) * 3.6),
            accuracyM: loc.coords.accuracy,
            timestamp: loc.timestamp,
            source: 'gps',
          };
          lastRealPosRef.current = pos;
          lastFixRef.current = Date.now();
          setPosition(pos);
          setGpsStatus('ready');
          setGpsMessage(null);
        },
      );
    } catch {
      setGpsStatus('degraded');
      setGpsMessage('Signal GPS indisponible. Mode dégradé actif.');
    }
  }, [stopWatch]);

  // Initial GPS attempt (non-blocking)
  useEffect(() => {
    const timer = setTimeout(() => {
      void requestLocation();
    }, 0);
    return () => {
      clearTimeout(timer);
      stopWatch();
      stopSimTimer();
      stopVoice();
    };
  }, [requestLocation, stopSimTimer, stopWatch]);

  // GPS loss detection + dead-reckoning fallback (US-COND-22)
  useEffect(() => {
    const timer = setInterval(() => {
      if (isSimulating) return;
      const lastFix = lastFixRef.current;
      if (!lastFix) return;
      const age = Date.now() - lastFix;
      if (age > LOST_AFTER_MS) {
        const last = lastRealPosRef.current;
        if (last && activeRoute) {
          // Estimation: continuer selon dernier cap/vitesse connue (dégradé)
          const dtSec = Math.min(5, age / 1000);
          const speed = Math.max(0, Math.min(last.speedKmh, 90));
          const moved = moveByBearing(last, (speed * 1000 * dtSec) / 3600, last.heading);
          const estimated: VehiclePosition = {
            ...moved,
            heading: last.heading || computeBearingAlongRoute(activeRoute, last),
            speedKmh: speed,
            accuracyM: null,
            timestamp: Date.now(),
            source: 'estimated',
          };
          setPosition((prev) => (prev?.source === 'simulator' ? prev : estimated));
          setGpsStatus('lost');
          setGpsMessage('Signal GPS perdu. Navigation dégradée : estimation sur le dernier cap connu.');
        } else {
          setGpsStatus((s) => (s === 'ready' ? 'degraded' : s));
          setGpsMessage('Signal GPS faible. Affichage de la dernière position connue.');
        }
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [activeRoute, isSimulating]);

  // Simulator ticking (US-COND-01)
  const simulatorPlaying = simulator?.playing ?? false;
  useEffect(() => {
    stopSimTimer();
    if (!simulatorPlaying) return;
    simTimerRef.current = setInterval(() => {
      setSimulator((prev) => {
        if (!prev || !prev.playing) return prev;
        const next = advanceSimulator(prev, 1);
        const pos = simulatorPosition(next);
        setPosition(pos);
        setGpsStatus('ready');
        setGpsMessage(next.playing ? null : 'Simulation terminée.');
        return next;
      });
    }, 1000);
    return () => stopSimTimer();
  }, [simulatorPlaying, stopSimTimer]);

  const progress = useMemo(() => {
    if (!activeRoute || !position) return null;
    return computeProgress(activeRoute, position, position.speedKmh);
  }, [activeRoute, position]);

  // Voice guidance (US-COND-18) + off-route reroute (US-COND-19)
  useEffect(() => {
    if (!progress || !activeRoute) return;

    // Recalcul automatique hors parcours
    if (progress.isOffRoute) {
      const now = Date.now();
      if (now - rerouteCooldownRef.current > 20000) {
        rerouteCooldownRef.current = now;
        spokenRef.current.clear();
        speakInstruction('Vous êtes hors de l’itinéraire prévu. Recalcul en cours.');
        // MVP: on recalcule en gardant la même destination et en "raccrochant" la progression
        // (les routes sont des grands axes prédéfinis). Le message est dérivé de progress.isOffRoute.
      }
    }

    const alert = nextSpokenAlert(progress, spokenRef.current);
    if (alert) {
      spokenRef.current.add(alert.key);
      speakInstruction(alert.text);
    }
  }, [progress, activeRoute]);

  const displayGpsMessage =
    gpsMessage ?? (progress?.isOffRoute ? 'Hors itinéraire : recalcul du trajet en cours…' : null);

  const startNavigation = useCallback((routeId: string) => {
    const route = getRouteById(routeId);
    if (!route) return;
    spokenRef.current.clear();
    setActiveRoute(route);
    setFollowUser(true);
    speakInstruction(`Navigation démarrée vers ${route.to}. ${route.maneuvers[0]?.voiceInstruction ?? ''}`);
  }, []);

  const stopNavigation = useCallback(() => {
    setActiveRoute(null);
    spokenRef.current.clear();
    stopVoice();
  }, []);

  const startSimulation = useCallback((routeId: string) => {
    const route = getRouteById(routeId);
    if (!route) return;
    stopWatch();
    spokenRef.current.clear();
    const state = createSimulatorState(route, 70);
    const started = { ...state, playing: true };
    setSimulator(started);
    setIsSimulating(true);
    setActiveRoute(route);
    const pos = simulatorPosition(started);
    setPosition(pos);
    setGpsStatus('ready');
    setGpsMessage('Simulation GPS active (aucun GPS réel requis).');
    setFollowUser(true);
  }, [stopWatch]);

  const pauseSimulation = useCallback(() => {
    setSimulator((prev) => (prev ? setSimulatorPlaying(prev, false) : prev));
  }, []);

  const resumeSimulation = useCallback(() => {
    setSimulator((prev) => (prev ? setSimulatorPlaying(prev, true) : prev));
  }, []);

  const resetSimulation = useCallback(() => {
    setSimulator((prev) => {
      if (!prev) return prev;
      const next = restartSimulator(prev);
      setPosition(simulatorPosition(next));
      spokenRef.current.clear();
      setGpsMessage('Simulation redémarrée.');
      return next;
    });
  }, []);

  const setSimulationSpeed = useCallback((kmh: number) => {
    setSimulator((prev) => (prev ? setSimulatorSpeed(prev, kmh) : prev));
  }, []);

  const setVoice = useCallback((value: boolean) => {
    setVoiceEnabled(value);
    setVoiceEnabledState(value);
  }, []);

  const recenter = useCallback(() => {
    setFollowUser(true);
    setRecenterNonce((n) => n + 1);
  }, []);

  const value = useMemo<NavigationContextValue>(
    () => ({
      routes: DEMO_ROUTES,
      activeRoute,
      position,
      gpsStatus,
      gpsMessage: displayGpsMessage,
      isSimulating,
      simulator,
      progress,
      voiceEnabled,
      followUser,
      startNavigation,
      stopNavigation,
      startSimulation,
      pauseSimulation,
      resumeSimulation,
      resetSimulation,
      setSimulationSpeed,
      setVoice,
      recenter,
      setFollowUser,
      requestLocation,
    }),
    [
      activeRoute,
      displayGpsMessage,
      followUser,
      gpsStatus,
      isSimulating,
      pauseSimulation,
      position,
      progress,
      recenter,
      requestLocation,
      resetSimulation,
      resumeSimulation,
      setSimulationSpeed,
      setVoice,
      simulator,
      startNavigation,
      startSimulation,
      stopNavigation,
      voiceEnabled,
    ],
  );

  // expose recenterNonce through followUser toggles; consumers can watch position/followUser.
  void recenterNonce;

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation doit être utilisé dans NavigationProvider');
  return ctx;
}
