import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ThemeDefinitionSchema,
  validateAssignmentUploadMeta,
  PortfolioUrlSchema,
  RegisterSchema,
} from './index.ts';

test('validates assignment file sizes and extensions cleanly', () => {
  const ok = validateAssignmentUploadMeta({ name: 'final_cut.mp4', size: 1024 * 1024 });
  assert.equal(ok.ok, true);

  const badExt = validateAssignmentUploadMeta({ name: 'malware.exe', size: 1024 });
  assert.equal(badExt.ok, false);

  const tooBig = validateAssignmentUploadMeta({ name: 'huge.zip', size: 300 * 1024 * 1024 });
  assert.equal(tooBig.ok, false);
});

test('enforces strict https/http portfolio URLs and student registration rules', () => {
  assert.equal(PortfolioUrlSchema.safeParse('javascript:alert(1)').success, false);
  assert.equal(PortfolioUrlSchema.safeParse('https://vimeo.com/123456').success, true);
  assert.equal(
    RegisterSchema.safeParse({
      fullName: 'Ari',
      username: 'ari_edits',
      email: 'ari@example.com',
      password: 'Password9',
      confirmPassword: 'Password9',
    }).success,
    true
  );
  assert.equal(
    ThemeDefinitionSchema.safeParse({
      id: 'electric_purple',
      code: 'BAD',
      name: 'Invalid',
      mood: 'Invalid',
      description: 'Too short',
    }).success,
    false
  );
});
