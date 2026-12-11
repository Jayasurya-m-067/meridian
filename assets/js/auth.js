import { SUPABASE_ANON_KEY, SUPABASE_URL } from './supabase-config.js';
import { html } from './ui.js';

const SUPABASE_CLIENT_MODULE = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';

let client = null;
let gateMode = 'signin';
let gateEmail = '';
let gateStatus = '';
let gateError = '';
let gateRoot = null;
let authConfigured = false;
let initError = '';
let verifiedUser = null;

function configIsValid() {
  try {
    const url = new URL(SUPABASE_URL);
    return url.protocol === 'https:' && !!url.hostname && !!SUPABASE_ANON_KEY.trim();
  } catch (e) {
    return false;
  }
}

export async function initializeAuth() {
  authConfigured = configIsValid();
  if (!authConfigured) return false;

  try {
    const { createClient } = await import(SUPABASE_CLIENT_MODULE);
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
        flowType: 'pkce',
      },
    });
  } catch (err) {
    initError = `Could not load the Supabase client: ${err.message || err}`;
    throw new Error(initError);
  }
  return true;
}

export function getSupabaseClient() {
  if (!client) throw new Error('Supabase is not configured or initialized.');
  return client;
}

export async function getInitialSession() {
  const { data, error } = await getSupabaseClient().auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getAccessToken() {
  const session = await getInitialSession();
  return session?.access_token || null;
}

export async function getVerifiedUser() {
  const { data, error } = await getSupabaseClient().auth.getUser();
  if (error) throw error;
  const user = data.user;
  const verified = !!(user && (user.email_confirmed_at || user.confirmed_at));
  verifiedUser = verified ? user : null;
  return { user, verified };
}

export function getCurrentUser() {
  return verifiedUser;
}

export function subscribeAuth(listener) {
  const { data } = getSupabaseClient().auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') verifiedUser = null;
    queueMicrotask(() => listener(event, session));
  });
  return () => data.subscription.unsubscribe();
}

export function setAuthGateMode(mode, message = '') {
  gateMode = mode;
  gateStatus = message;
  gateError = '';
  if (gateRoot) drawAuthGate();
}

export async function signOut() {
  const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' });
  if (error) throw error;
}

function setGateError(err) {
  gateError = err && err.message ? err.message : String(err);
  gateStatus = '';
  drawAuthGate();
}

export async function claimUsername(username, displayName = '') {
  const cleaned = String(username || '').trim().toLowerCase();
  if (!cleaned) return null;
  if (!/^[a-z0-9_]{3,30}$/.test(cleaned)) {
    throw new Error('Username must be 3-30 lowercase letters, numbers, or underscores.');
  }
  const { data, error } = await getSupabaseClient().rpc('claim_username', {
    p_username: cleaned,
    p_display_name: displayName || '',
  });
  if (error) throw error;
  return data;
}

export async function getUserProfile() {
  const user = getCurrentUser();
  if (!user?.id) return null;
  try {
    const { data, error } = await getSupabaseClient()
      .from('user_profiles')
      .select('username, display_name')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) return null;
    return data || null;
  } catch (e) {
    return null;
  }
}

async function resolveIdentifierToEmail(identifier) {
  const cleaned = String(identifier || '').trim().toLowerCase();
  if (!cleaned) throw new Error('Enter your username or email.');
  if (cleaned.includes('@')) return cleaned;
  const { data, error } = await getSupabaseClient().rpc('resolve_login_email', {
    p_identifier: cleaned,
  });
  if (error) {
    throw new Error('Username login requires the latest Supabase migration, or sign in with your email address.');
  }
  if (!data) {
    throw new Error('No account found with that username. Check your spelling or sign in with email.');
  }
  return String(data).trim().toLowerCase();
}

function drawAuthGate() {
  if (!gateRoot) return;
  const message = gateStatus
    ? html`<p class="auth-message" role="status">${gateStatus}</p>`
    : '';
  const error = gateError
    ? html`<p class="auth-error" role="alert">${gateError}</p>`
    : '';
  let form = '';
  let title = 'Welcome back';
  let description = 'Sign in to open your private Meridian workspace.';

  if (gateMode === 'signin') {
    form = html`
      <form data-auth-form="signin">
        <label>Username or email<input name="identifier" type="text" autocomplete="username" placeholder="username or you@example.com" required value="${gateEmail}"></label>
        <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
        <button class="btn btn-primary" type="submit">Login</button>
      </form>
      <div class="auth-links">
        <button type="button" data-auth-mode="forgot">Forgot password?</button>
        <button type="button" data-auth-mode="signup">Sign up</button>
      </div>
    `;
  } else if (gateMode === 'signup') {
    title = 'Create your account';
    description = 'We will email a one-time verification code before opening your workspace.';
    form = html`
      <form data-auth-form="signup">
        <label>Username<input name="username" type="text" autocomplete="username" pattern="[a-zA-Z0-9_]{3,30}" title="3-30 letters, numbers, or underscores" placeholder="e.g. surya_01"></label>
        <label>Email<input name="email" type="email" autocomplete="email" required value="${gateEmail}"></label>
        <label>Password<input name="password" type="password" autocomplete="new-password" minlength="8" required></label>
        <label>Confirm password<input name="confirmPassword" type="password" autocomplete="new-password" minlength="8" required></label>
        <button class="btn btn-primary" type="submit">Send verification code</button>
      </form>
      <div class="auth-links"><button type="button" data-auth-mode="signin">Back to sign in</button></div>
    `;
  } else if (gateMode === 'verify') {
    title = 'Verify your email';
    description = `Enter the code sent to ${gateEmail}.`;
    form = html`
      <form data-auth-form="verify">
        <label>Verification code<input name="token" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,8}" required></label>
        <button class="btn btn-primary" type="submit">Verify and continue</button>
      </form>
      <div class="auth-links">
        <button type="button" data-auth-action="resend">Resend code</button>
        <button type="button" data-auth-mode="signin">Back to sign in</button>
      </div>
    `;
  } else if (gateMode === 'forgot') {
    title = 'Reset your password';
    description = 'We will send a secure password-reset email to your account.';
    form = html`
      <form data-auth-form="forgot">
        <label>Email<input name="email" type="email" autocomplete="email" required value="${gateEmail}"></label>
        <button class="btn btn-primary" type="submit">Send reset email</button>
      </form>
      <div class="auth-links"><button type="button" data-auth-mode="signin">Back to sign in</button></div>
    `;
  } else if (gateMode === 'reset') {
    title = 'Choose a new password';
    description = 'Save your new password to finish account recovery.';
    form = html`
      <form data-auth-form="reset">
        <label>New password<input name="password" type="password" autocomplete="new-password" minlength="8" required></label>
        <button class="btn btn-primary" type="submit">Update password</button>
      </form>
    `;
  }

  gateRoot.innerHTML = String(html`
    <section class="auth-page" aria-labelledby="authTitle">
      <div class="auth-mark" aria-hidden="true">M</div>
      <div class="auth-card">
        <p class="auth-kicker">MERIDIAN · PRIVATE WORKSPACE</p>
        <h1 id="authTitle">${title}</h1>
        <p class="auth-description">${description}</p>
        ${authConfigured ? html`${message}${error}${form}` : html`
          <div class="auth-error" role="alert">
            ${initError || 'Authentication is not configured. Add the public Supabase project URL and anon key to assets/js/supabase-config.js, then apply the database migration.'}
          </div>
        `}
      </div>
    </section>
  `);
}

function wireAuthGate(root) {
  if (root.dataset.authWired === 'true') return;
  root.dataset.authWired = 'true';
  root.addEventListener('click', async (event) => {
    const modeButton = event.target.closest('[data-auth-mode]');
    const actionButton = event.target.closest('[data-auth-action]');
    if (modeButton && root.contains(modeButton)) {
      gateMode = modeButton.dataset.authMode;
      gateStatus = '';
      gateError = '';
      drawAuthGate();
      return;
    }
    if (!actionButton || !root.contains(actionButton)) return;
    try {
      gateError = '';
      gateStatus = '';
      if (actionButton.dataset.authAction === 'resend') {
        const { error } = await getSupabaseClient().auth.resend({ type: 'signup', email: gateEmail });
        if (error) throw error;
        gateStatus = 'A new verification code has been requested.';
        drawAuthGate();
      }
    } catch (err) {
      setGateError(err);
    }
  });

  root.addEventListener('submit', async (event) => {
    const form = event.target.closest('[data-auth-form]');
    if (!form || !root.contains(form)) return;
    event.preventDefault();
    const values = new FormData(form);
    gateError = '';
    gateStatus = '';
    const email = String(values.get('email') || gateEmail).trim().toLowerCase();
    try {
      if (form.dataset.authForm === 'signup') {
        gateEmail = email;
        const username = String(values.get('username') || '').trim().toLowerCase();
        if (username && !/^[a-z0-9_]{3,30}$/.test(username)) {
          throw new Error('Username must be 3-30 letters, numbers, or underscores.');
        }
        const password = String(values.get('password') || '');
        if (password !== String(values.get('confirmPassword') || '')) {
          throw new Error('The passwords do not match.');
        }
        const { error } = await getSupabaseClient().auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${location.origin}${location.pathname}`,
            data: username ? { username } : {},
          },
        });
        if (error) throw error;
        gateMode = 'verify';
        gateStatus = 'Check your email for the verification code.';
      } else if (form.dataset.authForm === 'verify') {
        const { data, error } = await getSupabaseClient().auth.verifyOtp({
          email: gateEmail,
          token: String(values.get('token') || '').trim(),
          type: 'signup',
        });
        if (error) throw error;
        const pendingUsername = data?.user?.user_metadata?.username;
        if (pendingUsername) {
          claimUsername(pendingUsername).catch(() => {});
        }
        gateStatus = 'Email verified. Loading your private workspace…';
      } else if (form.dataset.authForm === 'signin') {
        const identifier = String(values.get('identifier') || values.get('email') || gateEmail).trim();
        const resolvedEmail = await resolveIdentifierToEmail(identifier);
        gateEmail = resolvedEmail;
        const { data, error } = await getSupabaseClient().auth.signInWithPassword({
          email: resolvedEmail,
          password: String(values.get('password') || ''),
        });
        if (!error && data?.user?.user_metadata?.username) {
          claimUsername(data.user.user_metadata.username).catch(() => {});
        }
        if (error) {
          if (error.code === 'email_not_confirmed' || /email.*not confirmed/i.test(error.message || '')) {
            gateMode = 'verify';
            gateError = 'Verify your email before logging in. You can resend the verification code below.';
            drawAuthGate();
            return;
          }
          throw error;
        }
        gateStatus = 'Signed in. Checking account verification…';
      } else if (form.dataset.authForm === 'forgot') {
        gateEmail = email;
        const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
          redirectTo: `${location.origin}${location.pathname}#/reset`,
        });
        if (error) throw error;
        gateMode = 'signin';
        gateStatus = 'If that account exists, a password-reset email has been sent.';
      } else if (form.dataset.authForm === 'reset') {
        const { error } = await getSupabaseClient().auth.updateUser({
          password: String(values.get('password') || ''),
        });
        if (error) throw error;
        await signOut();
        gateMode = 'signin';
        gateStatus = 'Password updated. Sign in with your new password.';
      }
      drawAuthGate();
    } catch (err) {
      setGateError(err);
    }
  });
}

export function renderAuthGate(root, { mode = null, message = '', error = '' } = {}) {
  if (mode) gateMode = mode;
  gateStatus = message;
  gateError = error;
  gateRoot = root;
  wireAuthGate(root);
  drawAuthGate();
}
