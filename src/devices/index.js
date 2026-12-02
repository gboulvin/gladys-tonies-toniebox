// -----------------------------------------------------------------------------
// Device registry. Devices are DYNAMIC: they come from the Tonies account, one
// per Toniebox and per Creative-Tonie, so the discovery payload is built from
// the last snapshot of the cloud (see src/store.js).
// -----------------------------------------------------------------------------

import { toniebox } from './toniebox.js';
import { creativeTonie } from './creativeTonie.js';

// Scene trigger keys the integration fires (declared in the manifest).
export const BATTERY_LOW_TRIGGER = 'battery_low';
export const CONTENT_CHANGED_TRIGGER = 'content_changed';
export const SCENE_TRIGGER_KEYS = [BATTERY_LOW_TRIGGER, CONTENT_CHANGED_TRIGGER];

// Every (blueprint, snapshot entity) pair of a snapshot.
function entities(snapshot) {
  return [
    ...snapshot.tonieboxes.map((entity) => ({ blueprint: toniebox, entity })),
    ...snapshot.creativeTonies.map((entity) => ({ blueprint: creativeTonie, entity })),
  ];
}

/** The discovery payload: every box and Creative-Tonie of the snapshot. */
export function buildDiscoveredDevices(gladys, snapshot) {
  return entities(snapshot).map(({ blueprint, entity }) => blueprint.buildDevice(gladys, entity));
}

/** The snapshot entity (and its blueprint) behind a Gladys device, if any. */
export function findEntity(gladys, snapshot, externalId) {
  return entities(snapshot).find(
    ({ blueprint, entity }) => blueprint.externalId(gladys, entity) === externalId,
  );
}

/** The states of one device, from the snapshot ([] for an unknown device). */
export function statesOf(gladys, snapshot, externalId) {
  const found = findEntity(gladys, snapshot, externalId);
  return found ? found.blueprint.states(gladys, found.entity) : [];
}
