/**
 * Memory App — Standalone Supabase Auth Module (Private ES Module)
 * ────────────────────────────────────────────────────────────────
 * Completely decoupled from app.js and backend services.
 * Keeps supabaseClient, URL, and keys private inside module scope.
 */

import {
  createPrivateSupabaseClient,
  getAuthRedirectUrl,
  getRedirectUrl,
  isSupabaseConfigured,
} from './supabase-config.js';

let supabaseClient = null;
let currentAuthMode = 'signin'; // 'signin' | 'signup' | 'magic' | 'reset'

function initSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const client = createPrivateSupabaseClient();
  if (!client) {
    showAuthFeedback('error', 'Supabase SDK failed to load. Check your internet connection.');
    return null;
  }
  supabaseClient = client;
  return supabaseClient;
}

/* ── UI HELPERS ─────────────────────────────────────────── */
function switchAuthMode(mode) {
  currentAuthMode = mode;
  clearAuthFeedback();

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.mode === mode);
  });

  const panels = {
    signin: document.getElementById('panel-signin'),
    signup: document.getElementById('panel-signup'),
    magic: document.getElementById('panel-magic'),
    reset: document.getElementById('panel-reset'),
  };
  Object.entries(panels).forEach(([key, el]) => {
    if (!el) return;
    if (key === mode) {
      el.style.display = 'block';
      el.classList.remove('auth-panel-anim');
      void el.offsetWidth;
      el.classList.add('auth-panel-anim');
    } else {
      el.style.display = 'none';
      el.classList.remove('auth-panel-anim');
    }
  });

  const tabsWrap = document.getElementById('auth-tabs-wrap');
  const oauthWrap = document.getElementById('oauth-section');
  if (tabsWrap) tabsWrap.style.display = mode === 'reset' ? 'none' : 'flex';
  if (oauthWrap) oauthWrap.style.display = mode === 'reset' ? 'none' : 'block';

  const titles = {
    signin: ['Welcome back', 'Sign in to your Memory account'],
    signup: ['Create account', 'Start keeping AI memory in the open'],
    magic: ['OTP or Magic link', 'Sign in with a one-time code or email link'],
    reset: ['Reset password', 'Enter your email to receive a recovery link'],
  };
  const [heading, sub] = titles[mode] || titles.signin;
  setText('auth-heading', heading);
  setText('auth-subheading', sub);
}

function showAuthFeedback(type, message) {
  const box = document.getElementById('auth-feedback');
  const msgEl = document.getElementById('auth-feedback-msg');
  if (!box || !msgEl) return;

  box.className = `auth-feedback ${type}`;
  msgEl.textContent = message;
  box.style.display = 'flex';
}

function clearAuthFeedback() {
  const box = document.getElementById('auth-feedback');
  if (box) box.style.display = 'none';
}

function setLoading(btnId, isLoading, loadingText, defaultText) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = isLoading;
  btn.textContent = isLoading ? loadingText : defaultText;
  btn.style.opacity = isLoading ? '0.72' : '1';
}

function toggleInputVisibility(inputId, eyeIconId) {
  const input = document.getElementById(inputId);
  const eye = document.getElementById(eyeIconId);
  if (!input || !eye) return;
  const useEl = eye.querySelector('use') || eye;

  if (input.type === 'password') {
    input.type = 'text';
    input.style.letterSpacing = '0';
    useEl.setAttribute('href', '#ic-eye-off');
  } else {
    input.type = 'password';
    input.style.letterSpacing = '2px';
    useEl.setAttribute('href', '#ic-eye');
  }
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function requireConfiguredClient() {
  if (!supabaseClient) {
    showAuthFeedback('warn', 'Supabase is not configured yet.');
    return null;
  }
  return supabaseClient;
}

/* ── SUPABASE AUTH ACTIONS ──────────────────────────────── */
async function handleSignIn(event) {
  event.preventDefault();
  clearAuthFeedback();

  const email = document.getElementById('signin-email')?.value.trim();
  const password = document.getElementById('signin-password')?.value || '';
  if (!email || !password) {
    showAuthFeedback('error', 'Please enter both your email and password.');
    return;
  }

  const client = requireConfiguredClient();
  if (!client) return;

  setLoading('signin-submit-btn', true, 'Signing in...', 'Sign in');
  try {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      showAuthFeedback('error', error.message);
      return;
    }
    if (data?.session) renderAuthenticatedSession(data.session);
  } catch (err) {
    showAuthFeedback('error', err.message || 'Unable to sign in right now.');
  } finally {
    setLoading('signin-submit-btn', false, 'Signing in...', 'Sign in');
  }
}

async function handleSignUp(event) {
  event.preventDefault();
  clearAuthFeedback();

  const fullName = document.getElementById('signup-name')?.value.trim();
  const email = document.getElementById('signup-email')?.value.trim();
  const password = document.getElementById('signup-password')?.value || '';
  const confirm = document.getElementById('signup-confirm')?.value || '';

  if (!fullName || !email || !password) {
    showAuthFeedback('error', 'Please complete all required fields.');
    return;
  }
  if (password.length < 6) {
    showAuthFeedback('error', 'Password must be at least 6 characters.');
    return;
  }
  if (password !== confirm) {
    showAuthFeedback('error', 'Passwords do not match.');
    return;
  }

  const client = requireConfiguredClient();
  if (!client) return;

  const redirectTo = getRedirectUrl();
  setLoading('signup-submit-btn', true, 'Creating account...', 'Create account');
  try {
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: redirectTo,
      },
    });
    if (error) {
      showAuthFeedback('error', error.message);
      return;
    }
    if (data?.session) {
      renderAuthenticatedSession(data.session);
    } else {
      showAuthFeedback(
        'success',
        'Account created! Check your inbox to confirm your email before signing in.'
      );
    }
  } catch (err) {
    showAuthFeedback('error', err.message || 'Unable to create account.');
  } finally {
    setLoading('signup-submit-btn', false, 'Creating account...', 'Create account');
  }
}

function showOtpEntryStep() {
  const email = document.getElementById('magic-email')?.value.trim();
  if (!email) {
    showAuthFeedback('error', 'Enter your email address first.');
    return;
  }
  const emailStep = document.getElementById('magic-email-step');
  const otpStep = document.getElementById('magic-otp-step');
  if (emailStep) emailStep.style.display = 'none';
  if (otpStep) {
    otpStep.style.display = 'block';
    otpStep.classList.remove('auth-panel-anim');
    void otpStep.offsetWidth;
    otpStep.classList.add('auth-panel-anim');
  }
  document.getElementById('magic-otp-code')?.focus();
}

function resetOtpStep() {
  clearAuthFeedback();
  const emailStep = document.getElementById('magic-email-step');
  const otpStep = document.getElementById('magic-otp-step');
  if (otpStep) otpStep.style.display = 'none';
  if (emailStep) emailStep.style.display = 'block';
}

function parseUrlAuthFeedback() {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const queryParams = new URLSearchParams(window.location.search);
  const errorDesc = hashParams.get('error_description') || queryParams.get('error_description');
  const errorCode = hashParams.get('error') || queryParams.get('error');
  const hasCallbackTokens = Boolean(
    hashParams.get('access_token') ||
    queryParams.get('code') ||
    (queryParams.get('token_hash') && queryParams.get('type'))
  );

  if (errorDesc || errorCode) {
    const cleanUrl = `${window.location.pathname}${queryParams.get('mode') ? `?mode=${encodeURIComponent(queryParams.get('mode'))}` : ''}`;
    window.history.replaceState({}, document.title, cleanUrl);
    return { error: errorDesc || errorCode, hasCallbackTokens: false };
  }
  return { error: null, hasCallbackTokens };
}

function handleMagicPanelSubmit(event) {
  if (event) event.preventDefault();
  const otpStep = document.getElementById('magic-otp-step');
  if (otpStep && otpStep.style.display !== 'none') {
    return handleVerifyOtp();
  }
  return handleMagicLink(event);
}

async function handleMagicLink(event) {
  if (event) event.preventDefault();
  clearAuthFeedback();

  const email = document.getElementById('magic-email')?.value.trim();
  if (!email) {
    showAuthFeedback('error', 'Please enter your email address.');
    return;
  }

  const client = requireConfiguredClient();
  if (!client) return;

  const redirectTo = getRedirectUrl();
  setLoading('magic-submit-btn', true, 'Sending...', 'Send OTP / Magic link');
  setLoading('resend-otp-btn', true, 'Sending...', 'Resend code');
  try {
    const { error } = await client.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: true,
      },
    });
    if (error) {
      const msg = /rate limit/i.test(error.message)
        ? 'Email rate limit reached on Supabase default SMTP. Wait a bit or connect Custom SMTP in Supabase.'
        : error.message;
      showAuthFeedback('error', msg);
      return;
    }
    showOtpEntryStep();
    showAuthFeedback('success', `Sent to ${email}. Enter the OTP code from your email or click the Magic Link.`);
  } catch (err) {
    showAuthFeedback('error', err.message || 'Could not send OTP / magic link.');
  } finally {
    setLoading('magic-submit-btn', false, 'Sending...', 'Send OTP / Magic link');
    setLoading('resend-otp-btn', false, 'Sending...', 'Resend code');
  }
}

async function handleVerifyOtp() {
  clearAuthFeedback();

  const email = document.getElementById('magic-email')?.value.trim();
  const token = (document.getElementById('magic-otp-code')?.value || '').replace(/\s+/g, '').trim();
  if (!email || !token) {
    showAuthFeedback('error', 'Enter both your email and the OTP code.');
    return;
  }

  const client = requireConfiguredClient();
  if (!client) return;

  setLoading('verify-otp-btn', true, 'Verifying OTP...', 'Verify OTP & Sign in');
  try {
    const { data, error } = await client.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) {
      showAuthFeedback('error', error.message);
      return;
    }
    if (data?.session) {
      renderAuthenticatedSession(data.session);
    }
  } catch (err) {
    showAuthFeedback('error', err.message || 'Invalid or expired OTP code.');
  } finally {
    setLoading('verify-otp-btn', false, 'Verifying OTP...', 'Verify OTP & Sign in');
  }
}

async function handleResetPassword(event) {
  event.preventDefault();
  clearAuthFeedback();

  const email = document.getElementById('reset-email')?.value.trim();
  if (!email) {
    showAuthFeedback('error', 'Enter the email associated with your account.');
    return;
  }

  const client = requireConfiguredClient();
  if (!client) return;

  setLoading('reset-submit-btn', true, 'Sending reset email...', 'Send reset link');
  try {
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: getAuthRedirectUrl(),
    });
    if (error) {
      showAuthFeedback('error', error.message);
      return;
    }
    showAuthFeedback('success', `Password reset instructions sent to ${email}.`);
  } catch (err) {
    showAuthFeedback('error', err.message || 'Could not send reset email.');
  } finally {
    setLoading('reset-submit-btn', false, 'Sending reset email...', 'Send reset link');
  }
}

async function handleOAuthLogin(provider) {
  clearAuthFeedback();
  const client = requireConfiguredClient();
  if (!client) return;

  try {
    const { error } = await client.auth.signInWithOAuth({
      provider,
      options: { redirectTo: getRedirectUrl() },
    });
    if (error) showAuthFeedback('error', error.message);
  } catch (err) {
    showAuthFeedback('error', err.message || `Failed to start ${provider} sign in.`);
  }
}

async function handleSignOut() {
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  renderSignedOutView();
  showAuthFeedback('success', 'You have been signed out.');
}

/* ── SESSION VIEW ───────────────────────────────────────── */
function renderAuthenticatedSession(session) {
  const formView = document.getElementById('auth-forms-view');
  const sessionView = document.getElementById('auth-session-view');
  if (!formView || !sessionView) return;

  const user = session.user;
  const email = user?.email || 'Authenticated User';
  const fullName = user?.user_metadata?.full_name || email.split('@')[0];
  const initials =
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('') || 'U';
  const provider = user?.app_metadata?.provider || 'email';

  setText('session-avatar', initials);
  setText('session-name', fullName);
  setText('session-email', email);
  setText('session-uid', user?.id || '—');
  setText('session-provider', provider);

  formView.style.display = 'none';
  sessionView.style.display = 'flex';
}

function renderSignedOutView() {
  const formView = document.getElementById('auth-forms-view');
  const sessionView = document.getElementById('auth-session-view');
  if (formView) formView.style.display = 'flex';
  if (sessionView) sessionView.style.display = 'none';
}

function initClock() {
  const tick = () => {
    const now = new Date();
    const h = now.getHours() % 12 || 12;
    const m = String(now.getMinutes()).padStart(2, '0');
    document.querySelectorAll('.time').forEach(el => {
      el.textContent = `${h}:${m}`;
    });
  };
  tick();
  setInterval(tick, 30000);
}

// Expose only UI handlers for HTML event attributes (no keys or clients exposed)
Object.assign(window, {
  switchAuthMode,
  handleSignIn,
  handleSignUp,
  handleMagicPanelSubmit,
  handleMagicLink,
  handleVerifyOtp,
  showOtpEntryStep,
  resetOtpStep,
  handleResetPassword,
  handleOAuthLogin,
  handleSignOut,
  toggleInputVisibility,
});

/* ── BOOT ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  initClock();
  const urlFeedback = parseUrlAuthFeedback();
  const requestedMode = new URLSearchParams(window.location.search).get('mode');
  const validModes = ['signin', 'signup', 'magic', 'reset'];
  switchAuthMode(validModes.includes(requestedMode) ? requestedMode : 'signin');

  if (urlFeedback.error) {
    showAuthFeedback('error', urlFeedback.error);
  }

  const client = initSupabaseClient();
  if (!client) return;

  client.auth.onAuthStateChange((_event, session) => {
    if (session) {
      if (window.location.hash.includes('access_token') || window.location.search.includes('code=')) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      renderAuthenticatedSession(session);
    } else {
      renderSignedOutView();
    }
  });

  const { data } = await client.auth.getSession();
  if (data?.session) {
    if (window.location.hash.includes('access_token') || window.location.search.includes('code=')) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    renderAuthenticatedSession(data.session);
  }
});
