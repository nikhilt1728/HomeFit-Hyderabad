import { getDb } from '@/db';
import { visitRequests } from '@/db/schema';
import { getChatGPTUser } from '@/app/chatgpt-auth';

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user)
    return Response.json(
      { error: 'Sign in to request a visit.' },
      { status: 401 },
    );
  const body = (await request.json().catch(() => null)) as {
    listingId?: unknown;
    visitDate?: unknown;
    visitTime?: unknown;
    note?: unknown;
  } | null;
  if (
    !body ||
    typeof body.listingId !== 'string' ||
    typeof body.visitDate !== 'string' ||
    typeof body.visitTime !== 'string'
  )
    return Response.json({ error: 'Choose a date and time.' }, { status: 422 });
  const date = new Date(`${body.visitDate}T${body.visitTime}`);
  if (!Number.isFinite(date.getTime()) || date.getTime() < Date.now())
    return Response.json(
      { error: 'Choose a future visit time.' },
      { status: 422 },
    );
  const record = {
    id: crypto.randomUUID(),
    userId: user.userId,
    listingId: body.listingId.slice(0, 80),
    visitDate: body.visitDate,
    visitTime: body.visitTime,
    note: typeof body.note === 'string' ? body.note.trim().slice(0, 500) : '',
    status: 'requested',
    createdAt: Date.now(),
  };
  await getDb().insert(visitRequests).values(record);
  return Response.json({ visit: record }, { status: 201 });
}
