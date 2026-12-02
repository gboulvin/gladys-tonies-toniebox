import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, hasCredentials } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces numeric strings and trims the e-mail', () => {
  const config = normalizeConfig({
    username: ' a@b.c ',
    password: 'pw',
    poll_frequency: '600',
    battery_low_threshold: '15',
  });
  assert.equal(config.username, 'a@b.c');
  assert.equal(config.poll_frequency, 600);
  assert.equal(config.battery_low_threshold, 15);
});

test('normalizeConfig falls back to the default for an invalid number', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
});

test('hasCredentials needs both the e-mail and the password', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  assert.equal(hasCredentials(normalizeConfig({ username: 'a@b.c' })), false);
  assert.equal(hasCredentials(normalizeConfig({ username: 'a@b.c', password: 'x' })), true);
});
