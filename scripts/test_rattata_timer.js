const assert = require('node:assert/strict');
const {
  RAT_INTERVAL_MS,
  RAT_MIN_LIVE_AGE_MS,
  getMonitorChannels,
  hasMinimumLiveAge
} = require('../.github/scripts/update-rattata-timer');

const now = Date.parse('2026-12-07T20:00:00.000Z');
const minimumAgeStartedAt = new Date(now - RAT_MIN_LIVE_AGE_MS).toISOString();
const tooYoungStartedAt = new Date(now - RAT_MIN_LIVE_AGE_MS + 1).toISOString();

assert.equal(RAT_INTERVAL_MS, 90 * 60 * 1000);
assert.equal(RAT_MIN_LIVE_AGE_MS, 90 * 60 * 1000);
assert.equal(hasMinimumLiveAge(minimumAgeStartedAt, now), true);
assert.equal(hasMinimumLiveAge(tooYoungStartedAt, now), false);
assert.equal(hasMinimumLiveAge('', now), false);
assert.equal(hasMinimumLiveAge('invalid date', now), false);

const monitorChannels = getMonitorChannels({
  streamers: {
    mature: { key: 'mature', status: 'online', startedAt: minimumAgeStartedAt },
    tooYoung: { key: 'tooYoung', status: 'online', startedAt: tooYoungStartedAt },
    offline: { key: 'offline', status: 'offline', startedAt: new Date(now - 2 * RAT_MIN_LIVE_AGE_MS).toISOString() },
    noStartTime: { key: 'noStartTime', status: 'online' }
  }
}, now);

assert.deepEqual(monitorChannels.map(entry => entry.channel), ['mature']);
console.log('Rattata timer interval and live eligibility tests passed.');
