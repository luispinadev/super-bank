import type { NextRequest } from 'next/server';
import { get, remove, update } from '@/lib/mock-db/store';
import { isCollection, type Collection } from '@/lib/mock-db/types';

export const dynamic = 'force-dynamic';

type Ctx = RouteContext<'/api/[resource]/[id]'>;

async function resolve(
  ctx: Ctx,
): Promise<{ collection: Collection; id: number } | null> {
  const { resource, id } = await ctx.params;
  return isCollection(resource)
    ? { collection: resource, id: Number(id) }
    : null;
}

const notFound = () => Response.json({ error: 'Not found' }, { status: 404 });

const respond = (entity: unknown) =>
  entity ? Response.json(entity) : notFound();

// GET /api/{resource}/{id}
export async function GET(_request: NextRequest, ctx: Ctx) {
  const target = await resolve(ctx);
  if (!target) return notFound();
  return respond(await get(target.collection, target.id));
}

// PUT /api/{resource}/{id} - replace the whole record
export async function PUT(request: NextRequest, ctx: Ctx) {
  const target = await resolve(ctx);
  if (!target) return notFound();
  const body = await request.json();
  return respond(
    await update(target.collection, target.id, body, { merge: false }),
  );
}

// PATCH /api/{resource}/{id} - merge fields into the record
export async function PATCH(request: NextRequest, ctx: Ctx) {
  const target = await resolve(ctx);
  if (!target) return notFound();
  const body = await request.json();
  return respond(
    await update(target.collection, target.id, body, { merge: true }),
  );
}

// DELETE /api/{resource}/{id}
export async function DELETE(_request: NextRequest, ctx: Ctx) {
  const target = await resolve(ctx);
  if (!target) return notFound();
  return respond(await remove(target.collection, target.id));
}
