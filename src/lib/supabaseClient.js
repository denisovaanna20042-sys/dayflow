import { createClient } from '@supabase/supabase-js';

const env = import.meta.env || {};
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;

function createConfiguredClient() {
  if (!supabaseUrl || !supabasePublishableKey) return null;
  try {
    const parsedUrl = new URL(supabaseUrl);
    const localDevelopment = ['localhost', '127.0.0.1'].includes(parsedUrl.hostname);
    if (parsedUrl.protocol !== 'https:' && !(parsedUrl.protocol === 'http:' && localDevelopment)) return null;
    return createClient(supabaseUrl, supabasePublishableKey);
  } catch {
    return null;
  }
}

export const supabaseClient = createConfiguredClient();
export const supabaseConfigured = Boolean(supabaseClient);
