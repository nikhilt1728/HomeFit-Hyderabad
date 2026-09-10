import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { listings } from '@/db/schema';
import { getChatGPTUser } from '@/app/chatgpt-auth';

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
};
const textField = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';
const positiveInteger = (value: unknown, max: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 && number <= max
    ? number
    : null;
};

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
  const priceLakh = positiveInteger(body.priceLakh, 100000);
  const bedrooms = positiveInteger(body.bedrooms, 20);
  const bathrooms = positiveInteger(body.bathrooms, 20);
  const areaSqft = positiveInteger(body.areaSqft, 100000);
  if (
    !title ||
    !locality ||
    !address ||
    !propertyType ||
    !description ||
    !priceLakh ||
    !bedrooms ||
    !bathrooms ||
    !areaSqft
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
    status: 'active',
    createdAt: Date.now(),
  };
  try {
    await getDb().insert(listings).values(record);
    return Response.json({ listing: record }, { status: 201 });
  } catch {
    return Response.json(
      { error: 'The listing could not be saved. Please try again.' },
      { status: 503 },
    );
  }
}
