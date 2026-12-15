import { createTransfer, TransferError } from '@/lib/mock-db/transfers';

// POST /api/transfers - move money between two accounts and store the transaction
// (POST /api/transactions only stores the record). Responds with 404 when the
// destination doesn't exist, and 422 for any other invalid transfer
export async function POST(request: Request) {
  try {
    const transaction = await createTransfer(await request.json());
    return Response.json(transaction, { status: 201 });
  } catch (error) {
    if (!(error instanceof TransferError)) throw error;
    return Response.json({ error: error.message }, { status: error.status });
  }
}
