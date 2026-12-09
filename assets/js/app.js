/* ============================================================
   app.js — boot sequence
   ============================================================ */

import { initTheme, renderRail, renderTopbar, wireChrome, toast } from './chrome.js';
import { startRouter, stopRouter } from './router.js';
import { deactivateStore, initStore } from './store.js';
import {
  getInitialSession,
  getVerifiedUser,
  initializeAuth,
  renderAuthGate,
  subscribeAuth,
} from './auth.js';
import { importLegacyVaultIfRequested } from './modules/vault/vault-client.js';

async function boot() {
  initTheme();
  renderTopbar(['Overview']);
  wireChrome();
  let recoveryPending = false;

  const lockWorkspace = (message = '', error = '', mode = null) => {
    stopRouter();
    deactivateStore();
    document.body.classList.add('auth-gate');
    renderAuthGate(document.querySelector('#view'), { message, error, mode });
  };

  const activateWorkspace = async (session, event = '') => {
    const view = document.querySelector('#view');
    if (event === 'PASSWORD_RECOVERY') {
      recoveryPending = true;
      lockWorkspace('', 'Set your new password to continue.', 'reset');
      return;
    }
    if (!session) {
      recoveryPending = false;
      lockWorkspace();
      return;
    }

    lockWorkspace('Checking your verified account…');
    try {
      const { user, verified } = await getVerifiedUser();
      if (!user || !verified || user.id !== session.user.id) {
        lockWorkspace('', 'Verify your email before opening workspace data.', 'verify');
        return;
      }
      const confirmedId = user.id;
      const storeResult = await initStore(user, {
        confirmLegacyImport: async ({ keys }) => window.confirm(
          `Import legacy browser data (${keys.join(', ')}) into this new account? ` +
          'Shared local server data will not be imported. Existing cloud data will never be replaced.'
        ),
      });
      if (storeResult.stale) return;
      if (view !== document.querySelector('#view')) return;
      await importLegacyVaultIfRequested(async (count) => window.confirm(
        `Import ${count} legacy browser vault note(s) into this account? ` +
        'The shared Python vault is never imported and existing cloud notes are not replaced.'
      ));
      if (view !== document.querySelector('#view')) return;
      initTheme();
      document.body.classList.remove('auth-gate');
      recoveryPending = false;
      renderRail(user);
      renderTopbar(['Overview']);
      startRouter();
      document.body.dataset.activeUserId = confirmedId;
    } catch (err) {
      lockWorkspace('', `Workspace could not be loaded: ${err.message || err}`);
    }
  };

  try {
    const configured = await initializeAuth();
    if (!configured) {
      lockWorkspace();
      return;
    }
    await activateWorkspace(await getInitialSession());
    subscribeAuth((event, session) => {
      const activeId = document.body.dataset.activeUserId || '';
      const nextId = session?.user?.id || '';
      if (activeId && activeId !== nextId) {
        document.body.dataset.activeUserId = '';
        deactivateStore();
        location.reload();
        return;
      }
      if (event === 'PASSWORD_RECOVERY') {
        activateWorkspace(session, event);
      } else if (event === 'USER_UPDATED' && recoveryPending) {
        return;
      } else if (event === 'SIGNED_OUT' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        activateWorkspace(session, event);
      }
    });
  } catch (err) {
    lockWorkspace('', `Authentication could not be initialized: ${err.message || err}`);
  }

  document.addEventListener('meridian:persistence-error', (event) => {
    toast(`Cloud save failed: ${event.detail?.message || 'Unknown error'}`, 'Sync');
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
