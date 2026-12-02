import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ToniesError,
  createToniesClient,
  normalizeCreativeTonie,
  normalizeToniebox,
} from '../src/tonies.js';

const credentials = { username: 'a@b.c', password: 'secret' };
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

function routedFetch(routes) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    const route = Object.entries(routes).find(([suffix]) => url.endsWith(suffix));
    return route ? route[1](url, init) : json({}, 404);
  };
  fetchImpl.calls = calls;
  return fetchImpl;
}

test('normalizeToniebox clamps the battery and tolerates its absence', () => {
  assert.equal(normalizeToniebox({ id: 1, name: 'A', batteryLevel: 140 }, 'h').battery, 100);
  assert.equal(normalizeToniebox({ id: 1, name: 'A' }, 'h').battery, null);
  assert.equal(normalizeToniebox({ id: 1 }, 'h').name, 'Toniebox 1');
});

test('normalizeCreativeTonie reads the chapter count and the remaining time', () => {
  const tonie = normalizeCreativeTonie(
    { id: 'x', name: 'T', chaptersPresent: 4, secondsRemaining: 120 },
    'h',
  );
  assert.equal(tonie.chapters, 4);
  assert.equal(tonie.secondsRemaining, 120);
  assert.equal(normalizeCreativeTonie({ id: 'y', chapters: [{}, {}] }, 'h').chapters, 2);
});

test('fetchSnapshot logs in once, then reads boxes and Creative-Tonies', async () => {
  const fetchImpl = routedFetch({
    '/token': () => json({ access_token: 'tok', expires_in: 300 }),
    '/households': () => json([{ id: 'h1' }]),
    '/tonieboxes': () => json([{ id: 'b1', name: 'Box', batteryLevel: 55 }]),
    '/creativetonies': () => json([{ id: 'c1', name: 'CT', chaptersPresent: 2 }]),
  });
  const client = createToniesClient({ fetchImpl });
  const snapshot = await client.fetchSnapshot(credentials);
  assert.equal(snapshot.tonieboxes[0].battery, 55);
  assert.equal(snapshot.creativeTonies[0].chapters, 2);
  await client.fetchSnapshot(credentials);
  assert.equal(fetchImpl.calls.filter((c) => c.url.endsWith('/token')).length, 1);
  const api = fetchImpl.calls.find((c) => c.url.endsWith('/households'));
  assert.equal(api.init.headers.authorization, 'Bearer tok');
});

test('refused credentials raise an auth error', async () => {
  const client = createToniesClient({ fetchImpl: routedFetch({ '/token': () => json({}, 401) }) });
  await assert.rejects(client.fetchSnapshot(credentials), (err) => {
    assert.ok(err instanceof ToniesError);
    assert.equal(err.code, 'auth');
    assert.ok(!err.message.includes('secret'));
    return true;
  });
});

test('a network failure raises a network error', async () => {
  const client = createToniesClient({
    fetchImpl: async () => {
      throw new Error('ECONNRESET');
    },
  });
  await assert.rejects(client.fetchSnapshot(credentials), { code: 'network' });
});

test('an expired token is forgotten so the next call logs in again', async () => {
  let households = 0;
  const fetchImpl = routedFetch({
    '/token': () => json({ access_token: 'tok', expires_in: 300 }),
    '/households': () => (households++ === 0 ? json({}, 401) : json([])),
  });
  const client = createToniesClient({ fetchImpl });
  await assert.rejects(client.fetchSnapshot(credentials), { code: 'auth' });
  await client.fetchSnapshot(credentials);
  assert.equal(fetchImpl.calls.filter((c) => c.url.endsWith('/token')).length, 2);
});
