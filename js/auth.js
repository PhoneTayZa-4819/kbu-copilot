// ==================== ACCOUNT & ONE-CLICK LOGIN ====================
    function loadAccountsFromStorage() {
      try {
        const raw = localStorage.getItem(ACCOUNTS_KEY);
        state.accounts = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(state.accounts)) state.accounts = [];
        const activeId = localStorage.getItem(ACTIVE_ACCT_KEY);
        if (activeId) {
          state.currentUser = state.accounts.find(a => a.id === activeId) || null;
        }
      } catch (e) {
        state.accounts = [];
        state.currentUser = null;
      }
    }

    function saveAccountsToStorage() {
      try {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(state.accounts));
        if (state.currentUser) {
          localStorage.setItem(ACTIVE_ACCT_KEY, state.currentUser.id);
        } else {
          localStorage.removeItem(ACTIVE_ACCT_KEY);
        }
      } catch (e) {}
    }

    function getInitials(name) {
      return (name || 'KB').trim().split(/\s+/).slice(0, 2).map(w => w[0] ? w[0].toUpperCase() : '').join('') || 'KB';
    }

    function applyCurrentUserToPortal() {
      if (!state.currentUser) return;
      const u = state.currentUser;
      document.getElementById('sidebar-user-avatar').textContent = getInitials(u.name);
      document.getElementById('sidebar-user-name').textContent = u.name;
      document.getElementById('sidebar-user-id').textContent = u.studentId;
      document.getElementById('sidebar-user-program').textContent = u.program;
    }

    function renderSavedAccounts() {
      const container = document.getElementById('saved-accounts-list');
      if (state.accounts.length === 0) {
        container.innerHTML = `
          <div class="p-4 rounded-2xl bg-espressoDark border border-dashed border-gold/40 text-center space-y-1.5">
            <div class="text-xs font-bold text-gold">No accounts created yet</div>
            <p class="text-[11px] text-cream/70">Fill out the form on the right to create your first KBU account. After that, it will appear here for one-click login.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = state.accounts.map(acct => `
        <div class="group flex items-center gap-2">
          <button type="button" data-login-account="${escapeHtml(acct.id)}" class="flex-1 text-left p-3 rounded-2xl bg-espressoDark hover:bg-gold hover:text-espresso border border-gold/30 hover:border-espresso transition-all flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gold text-espresso border-2 border-espressoDark font-bold text-xs flex items-center justify-center shrink-0">${escapeHtml(getInitials(acct.name))}</div>
            <div class="min-w-0 flex-1 leading-tight">
              <div class="text-xs font-extrabold truncate">${escapeHtml(acct.name)}</div>
              <div class="text-[10px] font-mono opacity-80 truncate">${escapeHtml(acct.studentId)} · ${escapeHtml(acct.program)}</div>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-gold text-espresso text-[10px] font-extrabold shrink-0">Sign In →</span>
          </button>
          <button type="button" data-delete-account="${escapeHtml(acct.id)}" aria-label="Remove saved account" class="p-2 rounded-xl bg-white/10 hover:bg-red-500/80 text-cream/70 hover:text-white transition-colors shrink-0">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      `).join('');
      safeIcons();
    }

    function signInAccount(acct) {
      state.currentUser = acct;
      saveAccountsToStorage();
      applyCurrentUserToPortal();
      document.getElementById('auth-screen').classList.add('hidden');
      showToast(`Welcome back, ${acct.name}!`, `${acct.studentId} · ${acct.program}`);
    }

    function signOutToAuth() {
      state.currentUser = null;
      saveAccountsToStorage();
      renderSavedAccounts();
      document.getElementById('auth-screen').classList.remove('hidden');
      showToast('Signed out', 'Click any saved account or create a new one.');
    }
