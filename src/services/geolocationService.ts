import { FairLocation } from '../types';
import { BRAZILIAN_STATES } from '../data/brazilLocations';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface EnhancedGpsCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number; // in meters
  altitude: number | null;
  altitudeAccuracy: number | null;
  heading: number | null; // in degrees
  speed: number | null; // in km/h
  timestamp: number;
  latitudeDMS: string; // e.g. 15°36'03.6"S
  longitudeDMS: string; // e.g. 56°05'52.4"W
  formatted: string; // e.g. -15.601000°, -56.097900°
}

export interface CityCoordinate {
  uf: string;
  city: string;
  latitude: number;
  longitude: number;
}

// Coordinates for all Brazilian State Capitals and prominent fair locations
export const BRAZIL_CITY_COORDINATES: CityCoordinate[] = [
  { uf: 'AC', city: 'Rio Branco', latitude: -9.9754, longitude: -67.8249 },
  { uf: 'AL', city: 'Maceió', latitude: -9.6658, longitude: -35.7353 },
  { uf: 'AP', city: 'Macapá', latitude: 0.0389, longitude: -51.0664 },
  { uf: 'AM', city: 'Manaus', latitude: -3.119, longitude: -60.0217 },
  { uf: 'BA', city: 'Salvador', latitude: -12.9777, longitude: -38.5016 },
  { uf: 'CE', city: 'Fortaleza', latitude: -3.7319, longitude: -38.5267 },
  { uf: 'DF', city: 'Brasília', latitude: -15.7975, longitude: -47.8919 },
  { uf: 'ES', city: 'Vitória', latitude: -20.3155, longitude: -40.3128 },
  { uf: 'GO', city: 'Goiânia', latitude: -16.6869, longitude: -49.2648 },
  { uf: 'MA', city: 'São Luís', latitude: -2.5307, longitude: -44.3068 },
  { uf: 'MT', city: 'Cuiabá', latitude: -15.601, longitude: -56.0979 },
  { uf: 'MT', city: 'Várzea Grande', latitude: -15.665414, longitude:  -56.091845 },
  { uf: 'MS', city: 'Campo Grande', latitude: -20.4697, longitude: -54.6201 },
  { uf: 'MG', city: 'Belo Horizonte', latitude: -19.9167, longitude: -43.9345 },
  { uf: 'PA', city: 'Belém', latitude: -1.4558, longitude: -48.4902 },
  { uf: 'PB', city: 'João Pessoa', latitude: -7.1153, longitude: -34.861 },
  { uf: 'PR', city: 'Curitiba', latitude: -25.4284, longitude: -49.2733 },
  { uf: 'PE', city: 'Recife', latitude: -8.0476, longitude: -34.877 },
  { uf: 'PI', city: 'Teresina', latitude: -5.092, longitude: -42.8038 },
  { uf: 'RJ', city: 'Rio de Janeiro', latitude: -22.9068, longitude: -43.1729 },
  { uf: 'RN', city: 'Natal', latitude: -5.7945, longitude: -35.211 },
  { uf: 'RS', city: 'Porto Alegre', latitude: -30.0346, longitude: -51.2177 },
  { uf: 'RO', city: 'Porto Velho', latitude: -8.7619, longitude: -63.9039 },
  { uf: 'RR', city: 'Boa Vista', latitude: 2.8235, longitude: -60.6758 },
  { uf: 'SC', city: 'Florianópolis', latitude: -27.5954, longitude: -48.548 },
  { uf: 'SP', city: 'São Paulo', latitude: -23.5505, longitude: -46.6333 },
  { uf: 'SE', city: 'Aracaju', latitude: -10.9472, longitude: -37.0731 },
  { uf: 'TO', city: 'Palmas', latitude: -10.2491, longitude: -48.3243 },
];

export interface DetectedLocationResult {
  success: boolean;
  uf?: string;
  stateName?: string;
  city?: string;
  neighborhood?: string;
  street?: string;
  coordinates?: LocationCoordinates;
  recommendedFair?: FairLocation;
  distanceKm?: number;
  message?: string;
  source: 'gps_api' | 'gps_distance' | 'cache' | 'fallback';
}

export interface DistanceInfo {
  distanceKm: number;
  distanceMeters: number;
  formattedDistance: string;
  walkingTimeMin: number;
  drivingTimeMin: number;
  bearing: number;
  cardinalDirection: string;
}

// Convert decimal degrees to Degrees, Minutes, Seconds (DMS) string
export function toDMS(val: number, isLatitude: boolean): string {
  const abs = Math.abs(val);
  const degrees = Math.floor(abs);
  const minutesNotTruncated = (abs - degrees) * 60;
  const minutes = Math.floor(minutesNotTruncated);
  const seconds = Math.floor((minutesNotTruncated - minutes) * 60 * 10) / 10;
  let direction = '';
  if (isLatitude) {
    direction = val >= 0 ? 'N' : 'S';
  } else {
    direction = val >= 0 ? 'E' : 'W';
  }
  return `${degrees}°${minutes.toString().padStart(2, '0')}'${seconds.toFixed(1).padStart(4, '0')}"${direction}`;
}

// Haversine formula to compute distance in km between two lat/lon points
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Calculate compass bearing from point 1 to point 2
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): { bearing: number; cardinalDirection: string } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  let brng = (toDeg(Math.atan2(y, x)) + 360) % 360;

  const directions = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO', 'N'];
  const index = Math.round(brng / 45);
  const cardinalDirection = directions[index];

  return { bearing: Math.round(brng), cardinalDirection };
}

// Calculate comprehensive distance and ETA info
export function calculateDistanceInfo(
  userLat: number,
  userLon: number,
  targetLat: number,
  targetLon: number
): DistanceInfo {
  const km = calculateDistanceKm(userLat, userLon, targetLat, targetLon);
  const meters = Math.round(km * 1000);
  const formattedDistance =
    meters < 1000 ? `${meters} m` : `${km.toFixed(1).replace('.', ',')} km`;

  // Walking: ~4.8 km/h -> 12.5 min/km
  const walkingTimeMin = Math.max(1, Math.round(km * 12.5));
  // Driving urban: ~30 km/h -> 2 min/km + 1 min buffer
  const drivingTimeMin = Math.max(1, Math.round(km * 2 + 1));

  const { bearing, cardinalDirection } = calculateBearing(userLat, userLon, targetLat, targetLon);

  return {
    distanceKm: km,
    distanceMeters: meters,
    formattedDistance,
    walkingTimeMin,
    drivingTimeMin,
    bearing,
    cardinalDirection,
  };
}

// Find closest Brazilian city in our database by coordinates
export function findNearestBrazilianCity(
  latitude: number,
  longitude: number
): { city: string; uf: string; distanceKm: number } {
  let closest = BRAZIL_CITY_COORDINATES[0];
  let minDistance = Infinity;

  for (const item of BRAZIL_CITY_COORDINATES) {
    const dist = calculateDistanceKm(
      latitude,
      longitude,
      item.latitude,
      item.longitude
    );
    if (dist < minDistance) {
      minDistance = dist;
      closest = item;
    }
  }

  return {
    city: closest.city,
    uf: closest.uf,
    distanceKm: minDistance,
  };
}

class GeolocationService {
  private readonly CACHE_KEY = 'ecofeira_detected_location_cache';

  // Request browser geolocation with promises and timeout
  public getBrowserCoordinates(): Promise<LocationCoordinates> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        reject(new Error('Geolocalização não é suportada pelo seu navegador.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          let msg = 'Erro ao obter localização.';
          if (error.code === error.PERMISSION_DENIED) {
            msg = 'Permissão de GPS negada pelo usuário no navegador.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = 'Sinal GPS indisponível no dispositivo.';
          } else if (error.code === error.TIMEOUT) {
            msg = 'Tempo limite esgotado ao buscar sinal GPS.';
          }
          reject(new Error(msg));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  }

  // Request full high-accuracy GPS coordinates with accuracy, altitude, heading, speed
  public getLiveCoordinates(): Promise<EnhancedGpsCoordinates> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        reject(new Error('GPS não suportado neste navegador.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy, altitude, altitudeAccuracy, heading, speed } =
            position.coords;

          const speedKmh = speed !== null ? Math.round(speed * 3.6) : null;
          const latDMS = toDMS(latitude, true);
          const lonDMS = toDMS(longitude, false);
          const formatted = `${latitude.toFixed(6)}°, ${longitude.toFixed(6)}°`;

          resolve({
            latitude,
            longitude,
            accuracy: Math.round(accuracy),
            altitude: altitude !== null ? Math.round(altitude) : null,
            altitudeAccuracy: altitudeAccuracy !== null ? Math.round(altitudeAccuracy) : null,
            heading: heading !== null ? Math.round(heading) : null,
            speed: speedKmh,
            timestamp: position.timestamp,
            latitudeDMS: latDMS,
            longitudeDMS: lonDMS,
            formatted,
          });
        },
        (error) => {
          let msg = 'Falha ao sincronizar sinal GPS.';
          if (error.code === error.PERMISSION_DENIED) {
            msg = 'Acesso ao GPS não autorizado. Habilite a localização do navegador.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = 'Sinal do sensor GPS não encontrado.';
          } else if (error.code === error.TIMEOUT) {
            msg = 'Tempo limite de sincronização do GPS excedido.';
          }
          reject(new Error(msg));
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 0,
        }
      );
    });
  }

  // Live real-time continuous GPS tracking with watchPosition
  public watchLiveCoordinates(
    onUpdate: (coords: EnhancedGpsCoordinates) => void,
    onError?: (err: Error) => void
  ): () => void {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      if (onError) onError(new Error('GPS indisponível no navegador.'));
      return () => {};
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy, altitude, altitudeAccuracy, heading, speed } =
          position.coords;

        const speedKmh = speed !== null ? Math.round(speed * 3.6) : null;
        const latDMS = toDMS(latitude, true);
        const lonDMS = toDMS(longitude, false);
        const formatted = `${latitude.toFixed(6)}°, ${longitude.toFixed(6)}°`;

        onUpdate({
          latitude,
          longitude,
          accuracy: Math.round(accuracy),
          altitude: altitude !== null ? Math.round(altitude) : null,
          altitudeAccuracy: altitudeAccuracy !== null ? Math.round(altitudeAccuracy) : null,
          heading: heading !== null ? Math.round(heading) : null,
          speed: speedKmh,
          timestamp: position.timestamp,
          latitudeDMS: latDMS,
          longitudeDMS: lonDMS,
          formatted,
        });
      },
      (error) => {
        if (onError) onError(new Error(`Erro GPS: ${error.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 1000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }

  // Navigation URL generators using exact coordinates
  public getGoogleMapsRouteUrl(
    userLat: number,
    userLon: number,
    fairLat: number,
    fairLon: number
  ): string {
    return `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLon}&destination=${fairLat},${fairLon}&travelmode=driving`;
  }

  public getGoogleMapsPinUrl(lat: number, lon: number, label = 'Feira Livre EcoFeira'): string {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}&query_place_id=${encodeURIComponent(label)}`;
  }

  public getWazeRouteUrl(fairLat: number, fairLon: number): string {
    return `https://waze.com/ul?ll=${fairLat},${fairLon}&navigate=yes`;
  }

  public getAppleMapsRouteUrl(fairLat: number, fairLon: number): string {
    return `https://maps.apple.com/?daddr=${fairLat},${fairLon}`;
  }

  // Reverse geocoding via public API
  public async reverseGeocode(
    lat: number,
    lon: number
  ): Promise<{ city?: string; uf?: string; stateName?: string; neighborhood?: string; street?: string } | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`,
        { signal: controller.signal }
      );
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const stateName = data.principalSubdivision || '';
        const city = data.city || data.locality || '';
        const neighborhood = data.localityInfo?.administrative?.[3]?.name || '';
        const street = data.localityInfo?.administrative?.[4]?.name || '';

        // Find matching UF from Brazilian states
        const stateObj = BRAZILIAN_STATES.find(
          (s) =>
            s.name.toLowerCase() === stateName.toLowerCase() ||
            s.uf.toLowerCase() === stateName.toLowerCase()
        );

        return {
          city: city || stateObj?.capital,
          uf: stateObj?.uf,
          stateName: stateObj?.name || stateName,
          neighborhood,
          street,
        };
      }
    } catch {
      // Fallback silently if offline
    }
    return null;
  }

  // Detect location and recommend the nearest fair automatically
  public async detectAndMatchFair(fairs: FairLocation[]): Promise<DetectedLocationResult> {
    try {
      const coords = await this.getBrowserCoordinates();

      // 1. Try reverse geocoding
      const revGeocode = await this.reverseGeocode(coords.latitude, coords.longitude);

      let targetUf = revGeocode?.uf;
      let targetCity = revGeocode?.city;
      let distanceKm = 0;
      let source: 'gps_api' | 'gps_distance' = 'gps_api';

      // 2. Fallback distance calculation
      if (!targetUf) {
        const nearest = findNearestBrazilianCity(coords.latitude, coords.longitude);
        targetUf = nearest.uf;
        targetCity = nearest.city;
        distanceKm = nearest.distanceKm;
        source = 'gps_distance';
      }

      const stateObj = BRAZILIAN_STATES.find((s) => s.uf === targetUf);
      const stateName = stateObj?.name || targetUf;

      // 3. Find fair with coordinates closest to user
      let closestFair: FairLocation | undefined;
      let minDistance = Infinity;

      for (const f of fairs) {
        if (f.latitude !== undefined && f.longitude !== undefined) {
          const d = calculateDistanceKm(coords.latitude, coords.longitude, f.latitude, f.longitude);
          if (d < minDistance) {
            minDistance = d;
            closestFair = f;
          }
        }
      }

      // If no fair with coordinates, match by city or UF
      if (!closestFair) {
        closestFair = fairs.find(
          (f) =>
            f.state === targetUf &&
            targetCity &&
            f.city.toLowerCase() === targetCity.toLowerCase()
        );
      }
      if (!closestFair) {
        closestFair = fairs.find((f) => f.state === targetUf);
      }
      if (!closestFair) {
        closestFair = fairs[0];
      }

      if (closestFair && closestFair.latitude !== undefined && closestFair.longitude !== undefined) {
        distanceKm = calculateDistanceKm(
          coords.latitude,
          coords.longitude,
          closestFair.latitude,
          closestFair.longitude
        );
      }

      const result: DetectedLocationResult = {
        success: true,
        uf: targetUf,
        stateName,
        city: targetCity || closestFair?.city,
        neighborhood: revGeocode?.neighborhood,
        street: revGeocode?.street,
        coordinates: coords,
        recommendedFair: closestFair,
        distanceKm,
        source,
      };

      try {
        localStorage.setItem(this.CACHE_KEY, JSON.stringify(result));
      } catch {
        // Ignore storage errors
      }

      return result;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Falha na detecção de localização.';
      return {
        success: false,
        message: errorMsg,
        source: 'fallback',
      };
    }
  }

  // Read cached detected location if available
  public getCachedLocation(): DetectedLocationResult | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(this.CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

export const geolocationService = new GeolocationService();
