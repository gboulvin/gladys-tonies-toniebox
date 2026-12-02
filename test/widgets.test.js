import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { TONIES_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { createStore } from '../src/store.js';
import { normalizeConfig } from '../src/config.js';
import { fakeClient, makeSnapshot } from './helpers.js';

const config = normalizeConfig({ username: 'a@b.c', password: 'x' });
const widget = WIDGETS[TONIES_STATUS_WIDGET];

async function loadedStore(gladys) {
  const store = createStore({ gladys, client: fakeClient([makeSnapshot()]) });
  await store.refresh(config, { force: true });
  return store;
}

const getContent = (gladys, store) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config, store });

test('the content is rendered exactly as sent, loaded or not', async () => {
  const gladys = createFakeGladys();
  const empty = createStore({ gladys, client: fakeClient([makeSnapshot()]) });
  assert.deepEqual(validateWidgetContent(await getContent(gladys, empty)), []);
  assert.deepEqual(validateWidgetContent(await getContent(gladys, await loadedStore(gladys))), []);
});

test('the live tiles reference features the integration publishes', async () => {
  const gladys = createFakeGladys();
  const store = await loadedStore(gladys);
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, store.snapshot()).flatMap((d) =>
      d.features.map((f) => f.external_id),
    ),
  );
  const tiles = (await getContent(gladys, store)).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('the refresh button re-reads the cloud and answers a short toast', async () => {
  const gladys = createFakeGladys();
  const store = await loadedStore(gladys);
  const button = (await getContent(gladys, store)).components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: button.action.key, store, config });
  assert.ok(toast.en && toast.en.length <= 200);
});

test('an unknown widget action fails', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', store: await loadedStore(gladys), config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
