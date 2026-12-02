// -----------------------------------------------------------------------------
// Device type: CREATIVE-TONIE (the figurine holding the user's own content).
// One Gladys device per Creative-Tonie: how many chapters it holds and how much
// recording time is left.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const CREATIVE_TONIE_TYPE = 'creative-tonie';
const FEATURE = { CHAPTERS: 'chapters', REMAINING: 'seconds-remaining' };
// A Creative-Tonie holds 90 minutes; the cloud may announce a bit more.
const MAX_SECONDS = 7200;

export const creativeTonie = {
  type: CREATIVE_TONIE_TYPE,

  externalId: (gladys, tonie) => gladys.externalIds(CREATIVE_TONIE_TYPE, tonie.id).device,

  chaptersFeatureId: (gladys, tonie) =>
    gladys.externalIds(CREATIVE_TONIE_TYPE, tonie.id).feature(FEATURE.CHAPTERS),

  buildDevice(gladys, tonie) {
    const ids = gladys.externalIds(CREATIVE_TONIE_TYPE, tonie.id);
    return {
      name: tonie.name,
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Chapters',
          external_id: ids.feature(FEATURE.CHAPTERS),
          category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          min: 0,
          max: 99,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Remaining time',
          external_id: ids.feature(FEATURE.REMAINING),
          category: DEVICE_FEATURE_CATEGORIES.DURATION,
          type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
          unit: DEVICE_FEATURE_UNITS.SECONDS,
          min: 0,
          max: MAX_SECONDS,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  states(gladys, tonie) {
    const ids = gladys.externalIds(CREATIVE_TONIE_TYPE, tonie.id);
    return [
      { device_feature_external_id: ids.feature(FEATURE.CHAPTERS), state: tonie.chapters },
      {
        device_feature_external_id: ids.feature(FEATURE.REMAINING),
        state: Math.min(MAX_SECONDS, tonie.secondsRemaining),
      },
    ];
  },
};
