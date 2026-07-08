import { useEffect } from 'react';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import { DeviceMotion } from 'expo-sensors';

// Singleton subscription — only one DeviceMotion listener for the whole app.
// Each call to useDeviceRoll gets a shared Reanimated SharedValue that updates
// whenever the device tilts left/right (gamma angle, normalised -1 → 1).

let listenerCount = 0;
let subscription: ReturnType<typeof DeviceMotion.addListener> | null = null;
const callbacks = new Set<(gamma: number) => void>();

function startIfNeeded() {
  if (subscription) return;
  DeviceMotion.setUpdateInterval(50);
  subscription = DeviceMotion.addListener((data) => {
    const gamma = data.rotation?.gamma ?? 0;
    const normalised = Math.max(-1, Math.min(1, gamma / (Math.PI / 2)));
    callbacks.forEach((cb) => cb(normalised));
  });
}

function stopIfUnused() {
  if (callbacks.size > 0 || !subscription) return;
  subscription.remove();
  subscription = null;
}

// MAX_TILT: max px the water surface shifts from center on each side.
// At full tilt (phone on its side) the surface tilts by 2 × MAX_TILT_FRACTION
// of the container height — kept subtle so it always looks like water, not a mistake.
export const MAX_TILT_FRACTION = 0.22;

export function useDeviceRoll(): ReturnType<typeof useSharedValue<number>> {
  const roll = useSharedValue(0);

  useEffect(() => {
    const cb = (normalised: number) => {
      roll.value = withSpring(normalised, { damping: 20, stiffness: 90 });
    };
    callbacks.add(cb);
    startIfNeeded();

    return () => {
      callbacks.delete(cb);
      stopIfUnused();
    };
  }, [roll]);

  return roll;
}
