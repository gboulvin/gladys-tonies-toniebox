import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createStore } from '../src/store.js';
import { createSync } from '../src/sync.js';
import { ToniesError } from '../src/tonies.js';
import { normalizeConfig } from '../src/config.js';
import { fakeClient, makeSnapshot } from './helpers.js';

const config = normalizeConfig({ username: 'a@b.c', password: 'x' });

function setup(snapshots) {
  const gladys = createFakeGladys();
  const store = createStore({ gladys, client: fakeClient(snapshots) });
  return { gladys, store, sync: createSync(gladys, store) };
}

test('syncAccount publishes the devices and the connected status', async () => {
  const { gladys, sync } = setup([makeSnapshot()]);
  assert.equal(await sync.syncAccount(config, { force: true }), true);
  assert.equal(gladys.fake.discoveredDevices.length, 2);
  assert.equal(gladys.fake.connectionStatus.connected, true);
  assert.ok(gladys.fake.states.length >= 3, 'the states are published too');
});

test('a refused account reports a disconnected status, without throwing', async () => {
  const { gladys, sync } = setup([new ToniesError('auth', 'refused')]);
  assert.equal(await sync.syncAccount(config, { force: true }), false);
  assert.equal(gladys.fake.connectionStatus.connected, false);
  assert.ok(gladys.fake.connectionStatus.message.en.includes('refused'));
});

test('missing credentials report a disconnected status', async () => {
  const { gladys, sync } = setup([makeSnapshot()]);
  assert.equal(await sync.syncAccount(normalizeConfig(), { force: true }), false);
  assert.equal(gladys.fake.connectionStatus.connected, false);
});

test('pollDevice publishes the states of the polled device', async () => {
  const { gladys, sync } = setup([makeSnapshot()]);
  const device = { external_id: gladys.externalIds('toniebox', 'box1').device };
  assert.equal(await sync.pollDevice(device, config), true);
  const boxState = gladys.fake.states.find((s) => s.device_feature_external_id.endsWith('battery'));
  assert.equal(boxState.state, 80);
});
