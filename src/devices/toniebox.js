// -----------------------------------------------------------------------------
// Device type: TONIEBOX (the speaker). One Gladys device per box of the account.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const TONIEBOX_TYPE = 'toniebox';
const FEATURE = { BATTERY: 'battery' };

// The platform id is the box id given by the Tonies cloud, never its name.
export const toniebox = {
  type: TONIEBOX_TYPE,

  externalId: (gladys, box) => gladys.externalIds(TONIEBOX_TYPE, box.id).device,

  batteryFeatureId: (gladys, box) =>
    gladys.externalIds(TONIEBOX_TYPE, box.id).feature(FEATURE.BATTERY),

  buildDevice(gladys, box) {
    const ids = gladys.externalIds(TONIEBOX_TYPE, box.id);
    return {
      name: box.name,
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Battery',
          external_id: ids.feature(FEATURE.BATTERY),
          category: DEVICE_FEATURE_CATEGORIES.BATTERY,
          type: DEVICE_FEATURE_TYPES.BATTERY.INTEGER,
          unit: DEVICE_FEATURE_UNITS.PERCENT,
          min: 0,
          max: 100,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  // States to publish; a value the cloud does not report is left out.
  states(gladys, box) {
    return box.battery === null
      ? []
      : [
          {
            device_feature_external_id: toniebox.batteryFeatureId(gladys, box),
            state: box.battery,
          },
        ];
  },
};
