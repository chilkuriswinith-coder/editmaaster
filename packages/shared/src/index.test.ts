import assert from 'node:assert/strict';
import test from 'node:test';
import { BRAND, ROLES, SOFTWARE_TRACKS } from './index.ts';

test('enforces THE 2BHK VERSE identity and 8 software disciplines', () => {
  assert.equal(BRAND.name, 'THE 2BHK VERSE');
  assert.equal(BRAND.campaignTitle, 'NEW YEAR. NEW SKILL.');
  assert.equal(BRAND.tagline, 'CREATE. LEARN. MASTER.');
  assert.equal(SOFTWARE_TRACKS.length, 8);
  assert.equal(ROLES.OWNER_ADMIN, 'owner_admin');
});
