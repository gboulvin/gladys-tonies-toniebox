// -----------------------------------------------------------------------------
// Manifest actions: buttons of the Configuration screen. The message resolved
// by the handler is displayed under the button.
// -----------------------------------------------------------------------------

import { foundMessage } from './messages.js';
import { hasCredentials } from './config.js';
import { ToniesError } from './tonies.js';

export const ACTIONS = {
  // Check the account credentials against the cloud and say what was found.
  // A failure throws: Gladys shows the message of the error under the button.
  async test_connection(_gladys, { config, store }) {
    if (!hasCredentials(config)) {
      throw new ToniesError('config', 'No Tonies credentials configured.');
    }
    const { tonieboxes, creativeTonies } = await store.refresh(config, { force: true });
    return foundMessage(tonieboxes.length, creativeTonies.length);
  },
};
