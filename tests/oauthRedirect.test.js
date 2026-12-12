import test from 'node:test';
import assert from 'node:assert/strict';
import { getOAuthRedirectUrl } from '../src/lib/oauthRedirect.js';

test('resolves the relative Vite base URL against the deployed project path', () => {
  assert.equal(
    getOAuthRedirectUrl('./', 'https://denisovaanna20042-sys.github.io/dayflow/'),
    'https://denisovaanna20042-sys.github.io/dayflow/',
  );
});

test('resolves the relative Vite base URL on the local development server', () => {
  assert.equal(
    getOAuthRedirectUrl('./', 'http://localhost:5173/'),
    'http://localhost:5173/',
  );
});
