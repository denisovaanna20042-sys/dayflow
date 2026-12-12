import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthRepository } from '../src/lib/authRepository.js';

test('checks email and password with the authentication service', async () => {
  const expectedUser = { id: 'auth-user-a', email: 'a@example.test' };
  const calls = [];
  const repository = createAuthRepository({
    auth: {
      signInWithPassword: async (credentials) => {
        calls.push(credentials);
        return { data: { user: expectedUser }, error: null };
      },
    },
  });

  assert.equal(await repository.signIn('a@example.test', 'correct-test-password'), expectedUser);
  assert.deepEqual(calls, [{ email: 'a@example.test', password: 'correct-test-password' }]);
});

test('does not accept an invalid password when the authentication service rejects it', async () => {
  const repository = createAuthRepository({
    auth: {
      signInWithPassword: async () => ({ data: { user: null }, error: new Error('Invalid login credentials') }),
    },
  });

  await assert.rejects(repository.signIn('a@example.test', 'wrong-password'), /Invalid login credentials/);
});

test('clears the service session on sign-out', async () => {
  let signedOut = false;
  const repository = createAuthRepository({ auth: { signOut: async () => { signedOut = true; return { error: null }; } } });
  await repository.signOut();
  assert.equal(signedOut, true);
});
