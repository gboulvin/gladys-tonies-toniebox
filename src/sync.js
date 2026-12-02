// -----------------------------------------------------------------------------
// Account synchronisation: read the cloud, publish the devices and report the
// connection status shown in the Gladys Configuration screen.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { buildDiscoveredDevices } from './devices/index.js';
import { describeError } from './messages.js';

const logger = createLogger({ name: 'sync' });

/**
 * Create the account synchroniser. `syncAccount` reads the cloud and publishes
 * the devices (idempotent upsert by external_id); `pollDevice` serves Gladys'
 * per-device polls from the shared snapshot. Neither throws: a failure is
 * reported once as a disconnected status, and the next success restores it.
 */
export function createSync(gladys, store) {
  let connected = null;

  async function setStatus(ok, err) {
    if (connected === ok && ok) return;
    connected = ok;
    await (
      ok ? gladys.setConnectionStatus(true) : gladys.setConnectionStatus(false, describeError(err))
    ).catch(() => {});
  }

  async function run(work) {
    try {
      await work();
      await setStatus(true);
      return true;
    } catch (err) {
      // Only the error class is logged: never credentials nor tokens.
      logger.error(`Tonies synchronisation failed (${err.code ?? 'unexpected'})`);
      await setStatus(false, err);
      return false;
    }
  }

  return {
    syncAccount: (config, { force = false } = {}) =>
      run(async () => {
        const snapshot = await store.refresh(config, { force });
        await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, snapshot));
      }),

    pollDevice: (device, config) =>
      run(async () => {
        await store.refresh(config);
        const states = store.statesOfDevice(device.external_id);
        if (states.length > 0) {
          await gladys.publishChangedStates(states);
        }
      }),
  };
}
