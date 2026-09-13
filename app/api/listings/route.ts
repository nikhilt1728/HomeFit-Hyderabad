import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { listings } from '@/db/schema';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { isHyderabadCoordinate, type NearbyLocation } from '@/lib/location';

type ListingPayload = {
  title?: unknown;
  locality?: unknown;
  address?: unknown;
  propertyType?: unknown;
  priceLakh?: unknown;
  bedrooms?: unknown;
  bathrooms?: unknown;
  areaSqft?: unknown;
  description?: unknown;
  imageUrl?: unknown;
  latitude?: unknown;
  longitude?: unknown;
  resolvedAddress?: unknown;
  nearby?: unknown;
};
const textField = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';
const positiveInteger = (value: unknown, max: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 && number <= max
    ? number
    : null;
};

const nearbyCategories = new Set([
  'School',
  'College',
  'Hospital',
  'Transit',
  'Shopping',
  'Park',
]);

function cleanNearby(value: unknown): NearbyLocation[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 16).flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const place = item as Record<string, unknown>;
    const latitude = Number(place.latitude);
    const longitude = Number(place.longitude);
    const distanceKm = Number(place.distanceKm);
    const name = textField(place.name, 100);
    const category = textField(place.category, 20);
    if (
      !name ||
      !nearbyCategories.has(category) ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      !isHyderabadCoordinate(latitude, longitude) ||
      !Number.isFinite(distanceKm) ||
      distanceKm < 0 ||
      distanceKm > 20
    )
      return [];
    return [
      {
        id: textField(place.id, 120) || crypto.randomUUID(),
        name,
        category: category as NearbyLocation['category'],
        latitude,
        longitude,
        distanceKm: Number(distanceKm.toFixed(2)),
      },
    ];
  });
}

export async function GET() {
  try {
    const rows = await getDb()
      .select()
      .from(listings)
      .where(eq(listings.status, 'active'))
      .orderBy(desc(listings.createdAt))
      .limit(100);
    return Response.json({ listings: rows });
  } catch {
    return Response.json({ listings: [] });
  }
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user)
    return Response.json(
      { error: 'Sign in to list a property.' },
      { status: 401 },
    );
  let body: ListingPayload;
  try {
    body = (await request.json()) as ListingPayload;
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const title = textField(body.title, 90);
  const locality = textField(body.locality, 60);
  const address = textField(body.address, 180);
  const propertyType = textField(body.propertyType, 30);
  const description = textField(body.description, 1200);
  const imageUrl = textField(body.imageUrl, 500) || null;
  const resolvedAddress = textField(body.resolvedAddress, 240) || null;
  const priceLakh = positiveInteger(body.priceLakh, 100000);
  const bedrooms = positiveInteger(body.bedrooms, 20);
  const bathrooms = positiveInteger(body.bathrooms, 20);
  const areaSqft = positiveInteger(body.areaSqft, 100000);
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const nearby = cleanNearby(body.nearby);
  if (
    !title ||
    !locality ||
    !address ||
    !propertyType ||
    !description ||
    !priceLakh ||
    !bedrooms ||
    !bathrooms ||
    !areaSqft ||
    !isHyderabadCoordinate(latitude, longitude)
  )
    return Response.json(
      { error: 'Complete every required property field.' },
      { status: 422 },
    );
  const record = {
    id: crypto.randomUUID(),
    ownerId: user.userId,
    ownerEmail: user.email,
    title,
    locality,
    address,
    propertyType,
    priceLakh,
    bedrooms,
    bathrooms,
    areaSqft,
    description,
    imageUrl,
    latitude,
    longitude,
    resolvedAddress,
    nearbyJson: JSON.stringify(nearby),
    status: 'active',
    createdAt: Date.now(),
  };
  try {
    await getDb().insert(listings).values(record);
    return Response.json({ listing: record }, { status: 201 });
  } catch (error) {
    console.error('Failed to save property listing', error);
    return Response.json(
      { error: 'The listing could not be saved. Please try again.' },
      { status: 503 },
    );
  }
}
