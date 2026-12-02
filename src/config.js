// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the
// received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  username: '',
  password: '',
  // Seconds between two reads of the Tonies cloud. Gladys polls at most once a
  // minute: slower intervals are applied by skipping cloud reads (see
  // src/store.js).
  poll_frequency: 300,
  // Battery percentage under which the `battery_low` scene trigger fires.
  battery_low_threshold: 20,
};

const toNumber = (value, fallback) => {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) ? number : fallback;
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    username: String(raw.username ?? '').trim(),
    password: String(raw.password ?? ''),
    // Numbers may arrive as strings from a form.
    poll_frequency: toNumber(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
    battery_low_threshold: toNumber(
      raw.battery_low_threshold,
      DEFAULT_CONFIG.battery_low_threshold,
    ),
  };
}

/** True when the account credentials are filled in. */
export function hasCredentials(config) {
  return config.username !== '' && config.password !== '';
}
