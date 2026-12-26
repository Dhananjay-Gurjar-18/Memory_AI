/**
 * Memory App — Supabase Session Bridge (Private Module Scope)
 * ───────────────────────────────────────────────────────────
 * Keeps the Supabase client, URL, and publishable key completely private
 * inside module scope. Exposes only minimal, frozen auth operations.
 */

import { createPrivateSupabaseClient, getRedirectUrl } from './supabase-config.js';

let _client = null;

function getClient() {
  if (_client) return _client;
  _client = createPrivateSupabaseClient();
  return _client;
}

window.SupabaseAuthBridge = Object.freeze({
  isAvailable() {
    return Boolean(getClient());
  },

  async getSession() {
    const client = getClient();
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error) return null;
    return data?.session || null;
  },

  async signInWithPassword(email, password) {
    const client = getClient();
    if (!client) {
      return { session: null, error: 'Authentication service is not configured.' };
    }
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { session: null, error: error.message };
    return { session: data?.session || null, error: null };
  },

  async signInWithGoogle() {
    const client = getClient();
    if (!client) {
      return { url: null, error: 'Authentication service is not configured.' };
    }
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getRedirectUrl(),
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) return { url: null, error: error.message };
    return { url: data?.url || null, error: null };
  },

  async signOut() {
    const client = getClient();
    if (!client) return;
    await client.auth.signOut();
  },

  async updateUserProfile({ fullName, email }) {
    const client = getClient();
    if (!client) {
      return { user: null, emailChangePending: false, error: 'Authentication service is not configured.' };
    }
    const { data: sessionData } = await client.auth.getSession();
    const currentEmail = sessionData?.session?.user?.email || '';
    const payload = {};
    if (typeof fullName === 'string' && fullName.trim()) {
      payload.data = { full_name: fullName.trim() };
    }
    const normalizedEmail = typeof email === 'string' ? email.trim() : '';
    const emailChanged = Boolean(normalizedEmail && normalizedEmail.toLowerCase() !== currentEmail.toLowerCase());
    if (emailChanged) {
      payload.email = normalizedEmail;
    }
    if (!payload.data && !payload.email) {
      return { user: sessionData?.session?.user || null, emailChangePending: false, error: null };
    }
    const { data, error } = await client.auth.updateUser(payload);
    if (error) {
      return { user: null, emailChangePending: false, error: error.message };
    }
    return {
      user: data?.user || null,
      emailChangePending: emailChanged,
      error: null,
    };
  },

  onAuthStateChange(handler) {
    const client = getClient();
    if (!client || typeof handler !== 'function') return null;
    return client.auth.onAuthStateChange((event, session) => {
      handler(event, session);
    });
  },
});
