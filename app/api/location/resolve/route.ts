import { getChatGPTUser } from '@/app/chatgpt-auth';
import {
  distanceKm,
  isHyderabadCoordinate,
  type NearbyLocation,
  parseCoordinatesFromMapUrl,
} from '@/lib/location';

type ResolvePayload = {
  address?: unknown;
  locality?: unknown;
  mapUrl?: unknown;
  latitude?: unknown;
  longitude?: unknown;
};

type OverpassElement = {
  id?: number;
  type?: string;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string>;
};

const textField = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

function googleMapsUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return (
      url.protocol === 'https:' &&
      (host === 'maps.app.goo.gl' ||
        host === 'goo.gl' ||
        host === 'google.com' ||
        host.endsWith('.google.com'))
    );
  } catch {
    return false;
  }
}

async function expandGoogleMapsUrl(value: string) {
  if (!googleMapsUrl(value)) return value;
  const direct = parseCoordinatesFromMapUrl(value);
  if (direct) return value;
  try {
    const response = await fetch(value, {
      redirect: 'follow',
      signal: AbortSignal.timeout(6500),
      headers: {
        Accept: 'text/html',
        'User-Agent': 'HomeFit-Hyderabad/1.0 (property-location-resolver)',
      },
    });
    const expanded = response.url;
    void response.body?.cancel();
    return googleMapsUrl(expanded) ? expanded : value;
  } catch {
    return value;
  }
}

async function geocode(address: string, locality: string) {
  const requestGeocode = async (query: string) => {
    const params = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      limit: '1',
      addressdetails: '1',
      countrycodes: 'in',
      viewbox: '78.10,17.75,78.75,17.10',
      bounded: '1',
    });
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      {
        signal: AbortSignal.timeout(8000),
        headers: {
          Accept: 'application/json',
          'Accept-Language': 'en-IN,en;q=0.8',
          'User-Agent': 'HomeFit-Hyderabad/1.0 (property-location-resolver)',
        },
      },
    );
    if (!response.ok) throw new Error('geocoding_unavailable');
    const results = (await response.json()) as Array<{
      lat?: string;
      lon?: string;
      display_name?: string;
    }>;
    return results[0] ?? null;
  };

  const addressQuery = /hyderabad/i.test(address)
    ? address
    : `${address}, Hyderabad, Telangana, India`;
  let first = await requestGeocode(addressQuery);
  let approximate = false;
  if (!first && locality) {
    await new Promise((resolve) => setTimeout(resolve, 1100));
    first = await requestGeocode(`${locality}, Hyderabad, Telangana, India`);
    approximate = Boolean(first);
  }
  if (!first) return null;
  return {
    latitude: Number(first.lat),
    longitude: Number(first.lon),
    displayName: first.display_name ?? addressQuery,
    approximate,
  };
}

async function reverseGeocode(latitude: number, longitude: number) {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: 'jsonv2',
    zoom: '18',
  });
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
      {
        signal: AbortSignal.timeout(8000),
        headers: {
          Accept: 'application/json',
          'Accept-Language': 'en-IN,en;q=0.8',
          'User-Agent': 'HomeFit-Hyderabad/1.0 (property-location-resolver)',
        },
      },
    );
    if (!response.ok) return '';
    const result = (await response.json()) as { display_name?: string };
    return result.display_name ?? '';
  } catch {
    return '';
  }
}

function categoryFor(tags: Record<string, string>) {
  if (tags.amenity === 'school') return 'School' as const;
  if (tags.amenity === 'college' || tags.amenity === 'university')
    return 'College' as const;
  if (tags.amenity === 'hospital' || tags.amenity === 'clinic')
    return 'Hospital' as const;
  if (
    tags.station === 'subway' ||
    tags.railway === 'station' ||
    tags.public_transport === 'station'
  )
    return 'Transit' as const;
  if (tags.shop === 'supermarket') return 'Shopping' as const;
  if (tags.leisure === 'park') return 'Park' as const;
  return null;
}

async function findNearby(latitude: number, longitude: number) {
  const query = `[out:json][timeout:14];(
    nwr(around:3500,${latitude},${longitude})["amenity"~"^(school|college|university|hospital|clinic)$"];
    nwr(around:3500,${latitude},${longitude})["shop"="supermarket"];
    nwr(around:5000,${latitude},${longitude})["railway"="station"];
    nwr(around:3500,${latitude},${longitude})["leisure"="park"];
  );out center tags 80;`;
  const response = await fetch(
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    {
      method: 'POST',
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(18000),
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'HomeFit-Hyderabad/1.0 (nearby-place-resolver)',
      },
    },
  );
  if (!response.ok) throw new Error('nearby_unavailable');
  const result = (await response.json()) as { elements?: OverpassElement[] };
  const found: NearbyLocation[] = [];
  const seen = new Set<string>();
  for (const element of result.elements ?? []) {
    const tags = element.tags ?? {};
    const name = (tags['name:en'] || tags.name || tags.brand || '').trim();
    const category = categoryFor(tags);
    const placeLatitude = element.lat ?? element.center?.lat;
    const placeLongitude = element.lon ?? element.center?.lon;
    if (!name || !category || !placeLatitude || !placeLongitude) continue;
    const key = `${category}:${name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    found.push({
      id: `${element.type ?? 'place'}-${element.id ?? key}`,
      name: name.slice(0, 100),
      category,
      latitude: placeLatitude,
      longitude: placeLongitude,
      distanceKm: Number(
        distanceKm(latitude, longitude, placeLatitude, placeLongitude).toFixed(
          2,
        ),
      ),
    });
  }
  found.sort((a, b) => a.distanceKm - b.distanceKm);
  const counts = new Map<NearbyLocation['category'], number>();
  return found.filter((place) => {
    const count = counts.get(place.category) ?? 0;
    if (count >= 2) return false;
    counts.set(place.category, count + 1);
    return true;
  });
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user)
    return Response.json(
      { error: 'Sign in to confirm a property location.' },
      { status: 401 },
    );

  let body: ResolvePayload;
  try {
    body = (await request.json()) as ResolvePayload;
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const address = textField(body.address, 180);
  const locality = textField(body.locality, 60);
  const mapUrl = textField(body.mapUrl, 600);
  let latitude = Number(body.latitude);
  let longitude = Number(body.longitude);
  let displayName = '';
  let locationWarning = '';

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    latitude = Number.NaN;
    longitude = Number.NaN;
    if (mapUrl) {
      if (!googleMapsUrl(mapUrl))
        return Response.json(
          { error: 'Paste a valid Google Maps link or use the address.' },
          { status: 422 },
        );
      const expanded = await expandGoogleMapsUrl(mapUrl);
      const coordinates = parseCoordinatesFromMapUrl(expanded);
      if (coordinates) {
        latitude = coordinates.latitude;
        longitude = coordinates.longitude;
      }
    }
    if (!Number.isFinite(latitude) && address) {
      try {
        const result = await geocode(address, locality);
        if (result) {
          latitude = result.latitude;
          longitude = result.longitude;
          displayName = result.displayName;
          if (result.approximate)
            locationWarning =
              'We found the locality centre. Move the pin to the exact property, then refresh nearby places.';
        }
      } catch {
        return Response.json(
          { error: 'The free location service is busy. Please try again.' },
          { status: 503 },
        );
      }
    }
  }

  if (!isHyderabadCoordinate(latitude, longitude))
    return Response.json(
      {
        error:
          'We could not place this property around Hyderabad. Check the address or map link.',
      },
      { status: 422 },
    );

  if (!displayName) displayName = await reverseGeocode(latitude, longitude);

  let nearby: NearbyLocation[] = [];
  let warning = locationWarning;
  try {
    nearby = await findNearby(latitude, longitude);
    if (!nearby.length)
      warning = [
        warning,
        'No named nearby places were found within the search area.',
      ]
        .filter(Boolean)
        .join(' ');
  } catch {
    warning = [
      warning,
      'The pin is confirmed, but nearby places could not be loaded. You can retry.',
    ]
      .filter(Boolean)
      .join(' ');
  }

  return Response.json({
    latitude,
    longitude,
    displayName: displayName || address,
    nearby,
    warning,
    attribution: '© OpenStreetMap contributors',
  });
}
