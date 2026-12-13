import type { NextRequest } from 'next/server';
import { create, list } from '@/lib/mock-db/store';
import { isCollection } from '@/lib/mock-db/types';

export const dynamic = 'force-dynamic';

const notFound = (resource: string) =>
  Response.json({ error: `Unknown resource "${resource}"` }, { status: 404 });

// GET /api/{users|customers|accounts|transactions}?field=value
export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/api/[resource]'>,
) {
  const { resource } = await ctx.params;
  if (!isCollection(resource)) return notFound(resource);
  const filters = Object.fromEntries(request.nextUrl.searchParams);
  return Response.json(await list(resource, filters));
}

// POST /api/{resource} - body is stored as-is, id is assigned
export async function POST(
  request: NextRequest,
  ctx: RouteContext<'/api/[resource]'>,
) {
  const { resource } = await ctx.params;
  if (!isCollection(resource)) return notFound(resource);
  const entity = await create(resource, await request.json());
  return Response.json(entity, { status: 201 });
}
