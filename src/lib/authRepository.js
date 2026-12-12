import { supabaseClient } from './supabaseClient.js';

export function createAuthRepository(client) {
  const requireAuthClient = () => {
    if (!client) throw new Error('Supabase is not configured.');
    return client;
  };

  return {
    subscribe(onUserChange) {
      const authClient = requireAuthClient();
      const { data: { subscription } } = authClient.auth.onAuthStateChange((_event, session) => {
        onUserChange(session?.user ?? null);
      });
      return () => subscription.unsubscribe();
    },

    async signIn(email, password) {
      const { data, error } = await requireAuthClient().auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data.user;
    },

    async signUp(email, password) {
      const { data, error } = await requireAuthClient().auth.signUp({ email, password });
      if (error) throw error;
      return data;
    },

    async signInWithGoogle(redirectTo) {
      const { data, error } = await requireAuthClient().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      });
      if (error) throw error;
      return data;
    },

    async signOut() {
      const { error } = await requireAuthClient().auth.signOut();
      if (error) throw error;
    },
  };
}

export const authRepository = createAuthRepository(supabaseClient);
