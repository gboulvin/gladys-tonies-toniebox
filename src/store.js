// -----------------------------------------------------------------------------
// Snapshot store: the last read of the Tonies cloud, shared by the poller, the
// scene actions, the widget and the manifest actions.
//
// The cloud is read at most once per `poll_frequency` (Gladys polls every
// device each minute; each poll would otherwise be a call), concurrent reads
// are merged, and every real read publishes the changed states and fires the
// scene triggers by comparing the new snapshot with the previous one.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { ToniesError } from './tonies.js';
import { toniebox } from './devices/toniebox.js';
import { creativeTonie } from './devices/creativeTonie.js';
import {
  BATTERY_LOW_TRIGGER,
  CONTENT_CHANGED_TRIGGER,
  buildDiscoveredDevices,
  statesOf,
} from './devices/index.js';

const logger = createLogger({ name: 'store' });

// Gladys' poll ticks drift by a few seconds: a read due within the next 30 s
// runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = 30_000;
// Re-send an unchanged state every 30 minutes so it stays recently dated.
const HEARTBEAT_MS = 30 * 60 * 1000;
const EMPTY = { tonieboxes: [], creativeTonies: [], fetchedAt: 0 };

/**
 * Compare two snapshots and fire the scene triggers (state vs event: states are
 * device features, the events say "this happened, with these details").
 * One event per TRANSITION, never one per read.
 */
export async function fireSceneEvents(gladys, previous, next, config) {
  const events = [];
  const threshold = config.battery_low_threshold;
  for (const box of next.tonieboxes) {
    const before = previous.tonieboxes.find((candidate) => candidate.id === box.id);
    if (before && before.battery !== null && box.battery !== null) {
      if (before.battery >= threshold && box.battery < threshold) {
        events.push([
          BATTERY_LOW_TRIGGER,
          { device: toniebox.externalId(gladys, box), battery: box.battery },
        ]);
      }
    }
  }
  for (const tonie of next.creativeTonies) {
    const before = previous.creativeTonies.find((candidate) => candidate.id === tonie.id);
    if (before && before.chapters !== tonie.chapters) {
      events.push([
        CONTENT_CHANGED_TRIGGER,
        {
          device: creativeTonie.externalId(gladys, tonie),
          chapters: tonie.chapters,
          previous_chapters: before.chapters,
        },
      ]);
    }
  }
  for (const [key, data] of events) {
    try {
      await gladys.publishSceneEvent(key, data);
    } catch (err) {
      logger.error(`Scene event ${key} not published`, err);
    }
  }
  return events.length;
}

export function createStore({ gladys, client }) {
  let snapshot = EMPTY;
  let loaded = false;
  let inflight = null;

  async function read(config) {
    const next = await client.fetchSnapshot(config);
    const previous = snapshot;
    snapshot = next;
    const wasLoaded = loaded;
    loaded = true;
    await publishAllStates();
    if (wasLoaded) {
      await fireSceneEvents(gladys, previous, next, config);
    }
    return snapshot;
  }

  async function publishAllStates() {
    const states = buildDiscoveredDevices(gladys, snapshot).flatMap((device) =>
      statesOf(gladys, snapshot, device.external_id),
    );
    if (states.length > 0) {
      await gladys.publishChangedStates(states, { heartbeat: HEARTBEAT_MS });
    }
  }

  const store = {
    snapshot: () => snapshot,
    isLoaded: () => loaded,

    statesOfDevice: (externalId) => statesOf(gladys, snapshot, externalId),

    /**
     * Read the cloud when the data is older than the refresh interval (or when
     * `force`d), and resolve the snapshot.
     */
    async refresh(config, { force = false } = {}) {
      if (!hasCredentials(config)) {
        throw new ToniesError('config', 'No Tonies credentials configured.');
      }
      const age = Date.now() - snapshot.fetchedAt;
      if (!force && loaded && age < config.poll_frequency * 1000 - POLL_TOLERANCE_MS) {
        return snapshot;
      }
      inflight ??= read(config).finally(() => {
        inflight = null;
      });
      return inflight;
    },
  };
  return store;
}
