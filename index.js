// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration: SDK wiring only. The handlers
// are registered BEFORE connect(); the logic lives in src/.
//
// Environment variables provided by the Gladys supervisor: GLADYS_HOST_API_URL,
// GLADYS_INTEGRATION_TOKEN, GLADYS_INTEGRATION_SELECTOR (read by the SDK).
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { ACTIONS } from './src/actions.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';
import { createStore } from './src/store.js';
import { createSync } from './src/sync.js';
import { createToniesClient } from './src/tonies.js';
import { MESSAGES } from './src/messages.js';

const gladys = new GladysIntegration();
const store = createStore({ gladys, client: createToniesClient() });
const sync = createSync(gladys, store);

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// Discovery: Gladys asks for the list of devices.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> reading the Tonies account');
  await sync.syncAccount(config, { force: true });
});

// Every feature is read-only: there is nothing to command.
gladys.onSetValue(async (device, feature) => {
  throw new Error(`${feature.external_id} is read-only`);
});

// Polling: Gladys polls each device once a minute; the store reads the cloud at
// the interval the user chose.
gladys.onPoll(async (device) => {
  await sync.pollDevice(device, config);
});

// Manifest actions (Configuration screen buttons).
for (const [actionKey, handler] of Object.entries(ACTIONS)) {
  gladys.onAction(actionKey, () => handler(gladys, { config, store }));
}

// Scene actions.
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config, store }));
}

// Dashboard widgets.
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, store }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config, store }),
  );
}

// Initial read, or after a configuration change.
async function start() {
  if (!hasCredentials(config)) {
    await gladys.setConnectionStatus(false, MESSAGES.noCredentials);
    return;
  }
  await sync.syncAccount(config, { force: true });
  refreshWidgets(gladys);
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await start();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await start();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Tonies integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
