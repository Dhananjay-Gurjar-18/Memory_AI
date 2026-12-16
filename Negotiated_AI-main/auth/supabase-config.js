/**
 * Supabase Client Auth Configuration (Private ES Module — Zero Globals)
 * ────────────────────────────────────────────────────────────────────
 * Credentials and client creation are scoped inside this ES module.
 * Nothing is attached to window / global scope.
 * Uses only the public publishable key (safe for frontend with RLS).
 */

const _SUPABASE_CONFIG = Object.freeze({
  url: 'https://dakumnvbfnetieslhsle.supabase.co',
  anonKey: 'sb_publishable_yvjfj6xQ9dqFbY7M3u9aYQ_2nYmzT7X',
  redirectTo: new URL('./index.html', window.location.href).href,
});

export function isSupabaseConfigured() {
  return Boolean(_SUPABASE_CONFIG.url && _SUPABASE_CONFIG.anonKey);
}

export function getRedirectUrl() {
  return _SUPABASE_CONFIG.redirectTo;
}

export function createPrivateSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    return null;
  }
  return window.supabase.createClient(_SUPABASE_CONFIG.url, _SUPABASE_CONFIG.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}
