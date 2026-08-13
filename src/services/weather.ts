import * as Location from 'expo-location';

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const REQUEST_TIMEOUT_MS = 5000;

let _cachedTemp: number | null = null;
let _cacheTime = 0;

export async function getCurrentTemperature(): Promise<number | null> {
  if (_cachedTemp !== null && Date.now() - _cacheTime < CACHE_TTL_MS) {
    return _cachedTemp;
  }

  try {
    // Read, never request. The permission prompt belongs to
    // onboarding/location — asking from here made iOS raise the system
    // dialog on top of the unlock ritual (and settings) on every open,
    // because the cache is only filled on success.
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') return null;

    const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
    const { latitude, longitude } = location.coords;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const url = `${OPEN_METEO_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = (await res.json()) as { current_weather?: { temperature: number } };
    const temp = data.current_weather?.temperature ?? null;

    if (temp !== null) {
      _cachedTemp = temp;
      _cacheTime = Date.now();
    }
    return temp;
  } catch {
    return _cachedTemp;
  }
}

export function clearWeatherCache(): void {
  _cachedTemp = null;
  _cacheTime = 0;
}
