import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { ACTIONS } from '../src/actions.js';
import { createStore } from '../src/store.js';
import { normalizeConfig } from '../src/config.js';
import { fakeClient, makeSnapshot } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ username: 'a@b.c', password: 'x' });
const keysOf = (list) => list.map((entry) => entry.key);

function setup(snapshots) {
  const gladys = createFakeGladys();
  const client = fakeClient(snapshots);
  return { gladys, client, store: createStore({ gladys, client }) };
}

test('battery_low fires once, on the crossing of the threshold only', async () => {
  const { gladys, store } = setup([
    makeSnapshot({ battery: 50 }),
    makeSnapshot({ battery: 19 }),
    makeSnapshot({ battery: 10 }),
  ]);
  await store.refresh(config, { force: true });
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read is no transition');
  await store.refresh(config, { force: true });
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, 'battery_low');
  assert.equal(data.battery, 19);
  assert.equal(data.device, gladys.externalIds('toniebox', 'box1').device);
  await store.refresh(config, { force: true });
  assert.equal(gladys.fake.sceneEvents.length, 1, 'already low: no new event');
});

test('content_changed fires when the chapter count changes', async () => {
  const { gladys, store } = setup([makeSnapshot({ chapters: 3 }), makeSnapshot({ chapters: 5 })]);
  await store.refresh(config, { force: true });
  await store.refresh(config, { force: true });
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, 'content_changed');
  assert.deepEqual([data.chapters, data.previous_chapters], [5, 3]);
});

test('event data only carries keys the trigger declares, as primitives', async () => {
  const { gladys, store } = setup([
    makeSnapshot({ battery: 50, chapters: 1 }),
    makeSnapshot({ battery: 5, chapters: 2 }),
  ]);
  await store.refresh(config, { force: true });
  await store.refresh(config, { force: true });
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const [name, value] of Object.entries(data)) {
      assert.ok(declared.includes(name), `data.${name} would be dropped by the core`);
      assert.notEqual(typeof value, 'object');
    }
  }
});

test('the store throttles cloud reads to the refresh interval', async () => {
  const { client, store } = setup([makeSnapshot()]);
  await store.refresh(config);
  await store.refresh(config);
  assert.equal(client.calls, 1);
  await store.refresh(config, { force: true });
  assert.equal(client.calls, 2);
});

test('concurrent reads are merged into one cloud call', async () => {
  const { client, store } = setup([makeSnapshot()]);
  await Promise.all([
    store.refresh(config, { force: true }),
    store.refresh(config, { force: true }),
  ]);
  assert.equal(client.calls, 1);
});

test('refreshing without credentials fails with a config error', async () => {
  const { store } = setup([makeSnapshot()]);
  await assert.rejects(store.refresh(normalizeConfig()), { code: 'config' });
});

test('refresh_tonies re-reads the cloud and returns the declared outputs', async () => {
  const { gladys, client, store } = setup([makeSnapshot()]);
  const outputs = await SCENE_ACTIONS.refresh_tonies(gladys, { fields: {}, config, store });
  assert.deepEqual(outputs, { tonieboxes: 1, creative_tonies: 1 });
  assert.equal(client.calls, 1);
  const declared = keysOf(manifest.scene_actions[0].outputs);
  for (const key of Object.keys(outputs)) assert.ok(declared.includes(key));
});

test('test_connection reports what was found, and fails without credentials', async () => {
  const { gladys, store } = setup([makeSnapshot()]);
  const message = await ACTIONS.test_connection(gladys, { config, store });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
  await assert.rejects(ACTIONS.test_connection(gladys, { config: normalizeConfig(), store }));
});
