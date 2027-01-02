import { useEffect, useState } from 'react';
import * as Location from 'expo-location';

export { SPEED_LOCK_THRESHOLD_KMH } from '@/utils/speedLock';


/** Reads speed only after the driver accepted location and the OS permission is active. */
export function useDrivingSpeed(enabled: boolean): number | null {
  const [speedKmh, setSpeedKmh] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    let subscription: Location.LocationSubscription | undefined;
    if (!enabled) return;

    void (async () => {
      try {
        const permission = await Location.getForegroundPermissionsAsync();
        if (!active) return;
        if (!permission.granted) { setSpeedKmh(null); return; }
        subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, distanceInterval: 5, timeInterval: 2_000 },
          (position) => {
            if (!active) return;
            const metersPerSecond = position.coords.speed;
            setSpeedKmh(metersPerSecond === null || metersPerSecond < 0 ? 0 : metersPerSecond * 3.6);
          },
        );
      } catch {
        if (active) setSpeedKmh(null);
      }
    })();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, [enabled]);

  return speedKmh;
}