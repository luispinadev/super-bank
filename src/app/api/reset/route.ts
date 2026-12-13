import { resetDb } from '@/lib/mock-db/store';

export const dynamic = 'force-dynamic';

// POST /api/reset - restore the mock database to the seed data
export async function POST() {
  return Response.json(await resetDb());
}
