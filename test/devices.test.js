import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, findEntity, statesOf } from '../src/devices/index.js';
import { makeSnapshot } from './helpers.js';

const gladys = createFakeGladys();
const snapshot = makeSnapshot();

test('one device per Toniebox and per Creative-Tonie, keyed on the cloud ids', () => {
  const devices = buildDiscoveredDevices(gladys, snapshot);
  assert.equal(devices.length, 2);
  assert.equal(devices[0].external_id, gladys.externalIds('toniebox', 'box1').device);
  assert.equal(devices[1].external_id, gladys.externalIds('creative-tonie', 'ct1').device);
});

test('every feature carries name, min, max, read_only and has_feedback', () => {
  for (const device of buildDiscoveredDevices(gladys, snapshot)) {
    assert.ok(device.features.length > 0);
    for (const feature of device.features) {
      for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
      }
    }
  }
});

test('the discovery payload is accepted by the fake Gladys', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, snapshot));
  assert.equal(fresh.fake.discoveredDevices.length, 2);
});

test('states come from the snapshot, a missing battery is skipped', () => {
  const boxId = gladys.externalIds('toniebox', 'box1').device;
  assert.equal(statesOf(gladys, snapshot, boxId)[0].state, 80);
  assert.deepEqual(statesOf(gladys, makeSnapshot({ battery: null }), boxId), []);
  const tonieId = gladys.externalIds('creative-tonie', 'ct1').device;
  assert.deepEqual(
    statesOf(gladys, snapshot, tonieId).map((s) => s.state),
    [3, 3600],
  );
  assert.deepEqual(statesOf(gladys, snapshot, 'unknown'), []);
  assert.equal(findEntity(gladys, snapshot, 'unknown'), undefined);
});
