import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '@/app/chatgpt-auth';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user)
    return Response.json(
      { error: 'Sign in to upload property photos.' },
      { status: 401 },
    );
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File))
    return Response.json({ error: 'Choose an image.' }, { status: 422 });
  if (!allowedTypes.has(file.type))
    return Response.json(
      { error: 'Use a JPG, PNG or WebP image.' },
      { status: 415 },
    );
  if (file.size > 8 * 1024 * 1024)
    return Response.json(
      { error: 'Images must be smaller than 8 MB.' },
      { status: 413 },
    );
  const extension =
    file.type === 'image/png'
      ? 'png'
      : file.type === 'image/webp'
        ? 'webp'
        : 'jpg';
  const key = `property-images/${user.userId}/${crypto.randomUUID()}.${extension}`;
  await env.FILES.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });
  return Response.json({ url: `/api/files/${key}` }, { status: 201 });
}
