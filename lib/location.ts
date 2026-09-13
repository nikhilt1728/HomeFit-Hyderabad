export const HYDERABAD_BOUNDS = {
  south: 17.1,
  north: 17.75,
  west: 78.1,
  east: 78.75,
} as const;

export type NearbyLocation = {
  id: string;
  name: string;
  category: 'School' | 'College' | 'Hospital' | 'Transit' | 'Shopping' | 'Park';
  latitude: number;
  longitude: number;
  distanceKm: number;
};

export function isHyderabadCoordinate(latitude: number, longitude: number) {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= HYDERABAD_BOUNDS.south &&
    latitude <= HYDERABAD_BOUNDS.north &&
    longitude >= HYDERABAD_BOUNDS.west &&
    longitude <= HYDERABAD_BOUNDS.east
  );
}

export function parseCoordinatesFromMapUrl(value: string) {
  let input = value.trim();
  if (!input) return null;
  try {
    input = decodeURIComponent(input);
  } catch {
    // Keep the original text when it contains malformed URL escapes.
  }

  const patterns = [
    /@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/,
    /[?&](?:query|q|destination|center)=(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/,
    /!3d(-?\d{1,2}(?:\.\d+))!4d(-?\d{1,3}(?:\.\d+))/,
    /(?:^|\s)(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)(?:\s|$)/,
  ];

  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (!match) continue;
    const latitude = Number(match[1]);
    const longitude = Number(match[2]);
    if (
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    )
      return { latitude, longitude };
  }
  return null;
}

export function distanceKm(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const latitudeDelta = radians(latitudeB - latitudeA);
  const longitudeDelta = radians(longitudeB - longitudeA);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(latitudeA)) *
      Math.cos(radians(latitudeB)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(distance: number) {
  if (distance < 1) return `${Math.max(50, Math.round(distance * 20) * 50)} m`;
  return `${distance.toFixed(distance < 10 ? 1 : 0)} km`;
}
