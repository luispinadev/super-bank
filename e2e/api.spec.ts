import { test, expect } from '@playwright/test';

// These tests use the seed data, so they run serially and reset the DB before each
// test. The UI tests only start once they are done (see playwright.config.ts).
test.describe.configure({ mode: 'serial' });

test.beforeEach(async ({ request }) => {
  const res = await request.post('/api/reset');
  expect(res.ok()).toBeTruthy();
});

test('lists seeded resources', async ({ request }) => {
  for (const resource of ['users', 'customers', 'accounts', 'transactions']) {
    const res = await request.get(`/api/${resource}`);
    expect(res.status()).toBe(200);
    expect((await res.json()).length).toBeGreaterThan(0);
  }
});

test('filters by field and by accountIBAN', async ({ request }) => {
  const accounts = await (await request.get('/api/accounts?ownerId=1')).json();
  expect(accounts.map((a: { id: number }) => a.id)).toEqual([1, 2]);

  const txs = await (
    await request.get('/api/transactions?accountIBAN=GB29NWBK60161331926819')
  ).json();
  expect(txs.map((t: { id: number }) => t.id)).toEqual([2, 3]);
});

test('create, read, patch, put and delete a transaction', async ({
  request,
}) => {
  const created = await request.post('/api/transactions', {
    data: {
      originAccountIBAN: 'DK5000400440116243',
      destinationAccountIBAN: 'GB29NWBK60161331926819',
      date: '2026-12-12T12:00:00.000Z',
      amount: 42,
      currency: 'EUR',
    },
  });
  expect(created.status()).toBe(201);
  const { id } = await created.json();
  expect(id).toBe(8);

  const fetched = await request.get(`/api/transactions/${id}`);
  expect((await fetched.json()).amount).toBe(42);

  const patched = await request.patch(`/api/transactions/${id}`, {
    data: { amount: 50 },
  });
  expect(await patched.json()).toMatchObject({
    id,
    amount: 50,
    currency: 'EUR',
  });

  const replaced = await request.put(`/api/transactions/${id}`, {
    data: { amount: 1 },
  });
  expect(await replaced.json()).toEqual({ id, amount: 1 });

  expect((await request.delete(`/api/transactions/${id}`)).status()).toBe(200);
  expect((await request.get(`/api/transactions/${id}`)).status()).toBe(404);
});

test('returns 404 for unknown resources and ids', async ({ request }) => {
  expect((await request.get('/api/foo')).status()).toBe(404);
  expect((await request.get('/api/users/999')).status()).toBe(404);
  expect((await request.patch('/api/users/999', { data: {} })).status()).toBe(
    404,
  );
});
