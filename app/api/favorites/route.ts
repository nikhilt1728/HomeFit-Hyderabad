import { and, desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { favorites } from '@/db/schema';
import { getChatGPTUser } from '@/app/chatgpt-auth';

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ listingIds: [] });
  try {
    const rows = await getDb()
      .select({ listingId: favorites.listingId })
      .from(favorites)
      .where(eq(favorites.userId, user.userId))
      .orderBy(desc(favorites.createdAt));
    return Response.json({ listingIds: rows.map((row) => row.listingId) });
  } catch {
    return Response.json({ listingIds: [] });
  }
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user)
    return Response.json({ error: 'Sign in to save homes.' }, { status: 401 });
  const body = (await request.json().catch(() => null)) as {
    listingId?: unknown;
    saved?: unknown;
  } | null;
  if (
    !body ||
    typeof body.listingId !== 'string' ||
    typeof body.saved !== 'boolean'
  )
    return Response.json(
      { error: 'Invalid favorite request.' },
      { status: 400 },
    );
  const listingId = body.listingId.slice(0, 80);
  const db = getDb();
  if (body.saved)
    await db
      .insert(favorites)
      .values({ userId: user.userId, listingId, createdAt: Date.now() })
      .onConflictDoNothing();
  else
    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, user.userId),
          eq(favorites.listingId, listingId),
        ),
      );
  return Response.json({ listingId, saved: body.saved });
}
