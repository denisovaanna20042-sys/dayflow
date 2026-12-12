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

test('creates an email account through Supabase Auth', async () => {
  const expected = { user: { id: 'auth-user-new', email: 'new@example.test' }, session: null };
  let credentials;
  const repository = createAuthRepository({
    auth: { signUp: async (input) => { credentials = input; return { data: expected, error: null }; } },
  });

  assert.equal(await repository.signUp('new@example.test', 'a-strong-test-password'), expected);
  assert.deepEqual(credentials, { email: 'new@example.test', password: 'a-strong-test-password' });
});

test('reports rejected email registration requests', async () => {
  const repository = createAuthRepository({
    auth: { signUp: async () => ({ data: null, error: new Error('Email address is not authorized') }) },
  });

  await assert.rejects(repository.signUp('new@example.test', 'a-strong-test-password'), /not authorized/);
});

test('starts Google OAuth with the configured application return URL', async () => {
  let request;
  const repository = createAuthRepository({
    auth: {
      signInWithOAuth: async (options) => {
        request = options;
        return { data: { provider: 'google', url: 'https://accounts.google.com/oauth' }, error: null };
      },
    },
  });

  await repository.signInWithGoogle('https://dayflow.example.test/dayflow/');
  assert.deepEqual(request, {
    provider: 'google',
    options: { redirectTo: 'https://dayflow.example.test/dayflow/' },
  });
});

test('reports a rejected Google OAuth request', async () => {
  const repository = createAuthRepository({
    auth: {
      signInWithOAuth: async () => ({ data: null, error: new Error('OAuth provider is not enabled') }),
    },
  });

  await assert.rejects(repository.signInWithGoogle('https://dayflow.example.test/dayflow/'), /OAuth provider is not enabled/);
});

test('clears the service session on sign-out', async () => {
  let signedOut = false;
  const repository = createAuthRepository({ auth: { signOut: async () => { signedOut = true; return { error: null }; } } });
  await repository.signOut();
  assert.equal(signedOut, true);
});
