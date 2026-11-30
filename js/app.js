// ==================== HELPERS ====================
    function safeIcons() {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    function escapeHtml(str) {
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function showToast(title, detail) {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      el.className = 'pointer-events-auto kbu-card-espresso rounded-2xl px-4 py-3 max-w-xs';
      el.innerHTML = `<div class="text-xs font-extrabold text-gold">${escapeHtml(title)}</div>${detail ? `<div class="text-[11px] text-cream/85 mt-0.5">${escapeHtml(detail)}</div>` : ''}`;
      container.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }

    function openModal(title, htmlContent) {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = htmlContent;
      document.getElementById('detail-modal').classList.remove('hidden');
      safeIcons();
    }

    function closeModal() {
      document.getElementById('detail-modal').classList.add('hidden');
    }

    // ==================== NAVIGATION ====================
    const viewTitles = {
      overview: 'AI ASSISTANCE CENTER',
      copilot: 'ASK AI COPILOT · BILINGUAL AGENT',
      internships: 'INTERNSHIP TRACKER & MATCHER',
      courses: 'EXPLORE KBU COURSES',
      library: 'MY SAVED LIBRARY',
      billing: 'BILLING & PAYMENTS'
    };

    function switchView(view) {
      state.activeView = view;
      ['overview', 'copilot', 'internships', 'courses', 'library', 'billing'].forEach(v => {
        document.getElementById(`view-${v}`).classList.toggle('hidden', v !== view);
      });
      document.getElementById('topbar-title').textContent = viewTitles[view] || 'AI ASSISTANCE CENTER';

      document.querySelectorAll('#main-sidebar [data-nav]').forEach(btn => {
        const isActive = btn.dataset.nav === view;
        btn.className = `${isActive ? 'sidebar-link-active' : 'sidebar-link-idle'} w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all`;
      });

      // Close mobile sidebar if open
      document.getElementById('main-sidebar').classList.add('-translate-x-full');
      document.getElementById('sidebar-backdrop').classList.add('hidden');

      window.scrollTo({ top: 0, behavior: 'smooth' });
      safeIcons();
    }

    // ==================== RENDERERS ====================
    function renderTestimonial() {
      const t = state.testimonials[state.quoteIndex];
      document.getElementById('testimonial-avatar').textContent = t.initials;
      document.getElementById('testimonial-quote').textContent = t.quote;
      document.getElementById('testimonial-author').textContent = t.author;
      document.getElementById('testimonial-counter').textContent = `${state.quoteIndex + 1}/${state.testimonials.length}`;
    }

    function renderInternships() {
      let list = [...state.internships];
      if (state.internFilter === 'credit') list = list.filter(i => i.credit);
      if (state.internFilter === 'hybrid') list = list.filter(i => i.hybrid);
      if (state.internSort === 'match') list.sort((a, b) => b.match - a.match);
      if (state.internSort === 'stipend') list.sort((a, b) => b.stipend - a.stipend);

      const grid = document.getElementById('internships-grid');
      grid.innerHTML = list.map(item => `
        <article class="kbu-card kbu-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-xl ${item.code === 'TC' ? 'bg-cream2' : item.code === 'BF' ? 'bg-gold' : item.code === 'CL' ? 'bg-espresso text-gold' : 'bg-cream2'} border-2 border-espresso flex items-center justify-center font-display text-lg shrink-0">${item.code}</div>
                <div>
                  <h3 class="font-bold text-base text-espresso leading-tight">${escapeHtml(item.title)}</h3>
                  <div class="text-xs text-mutedBrown font-medium">${escapeHtml(item.company)} · ${escapeHtml(item.location)}</div>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-gold border border-espresso text-[11px] font-extrabold shrink-0">${item.match}% Skill Fit</span>
            </div>
            <p class="text-xs text-mutedBrown leading-relaxed">${escapeHtml(item.desc)}</p>
            <div class="flex flex-wrap gap-1.5">
              ${item.perks.map(p => `<span class="px-2.5 py-0.5 rounded-full bg-cream border border-espresso text-[11px] font-bold">${escapeHtml(p)}</span>`).join('')}
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${item.tags.map(t => `<span class="px-2 py-0.5 rounded bg-cream2 text-[10px] font-semibold text-mutedBrown">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
          <div class="pt-3 border-t border-espresso/15 flex items-center justify-end gap-2">
            <button type="button" data-intern-req="${item.id}" class="kbu-pill px-4 py-2 rounded-full bg-espresso text-cream text-xs font-bold">View Requirements</button>
            <button type="button" data-intern-cv="${item.id}" class="kbu-pill px-4 py-2 rounded-full bg-gold text-espresso text-xs font-bold">✦ Auto-Tailor CV</button>
          </div>
        </article>
      `).join('');
    }

    function renderCourses() {
      const q = (document.getElementById('course-search').value || '').trim().toLowerCase();
      let list = state.courses.filter(c => {
        const matchTopic = state.courseTopic === 'All' || c.topic === state.courseTopic;
        const matchQuery = !q || c.title.toLowerCase().includes(q) || c.topic.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
        return matchTopic && matchQuery;
      });

      document.getElementById('courses-hours-kpi').textContent = `${state.courseHours} HOURS`;
      const grid = document.getElementById('courses-grid');
      if (list.length === 0) {
        grid.innerHTML = `<div class="col-span-full kbu-card rounded-2xl p-8 text-center text-sm text-mutedBrown">No courses match that filter.</div>`;
        return;
      }

      grid.innerHTML = list.map(c => `
        <article class="kbu-card kbu-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="w-10 h-10 rounded-xl bg-gold border-2 border-espresso flex items-center justify-center"><i data-lucide="terminal" class="w-5 h-5 text-espresso"></i></span>
              <button type="button" data-course-bm="${c.id}" aria-label="Bookmark course" class="w-8 h-8 rounded-full border-2 border-espresso ${c.bookmarked ? 'bg-gold' : 'bg-white'} flex items-center justify-center">
                <i data-lucide="bookmark" class="w-4 h-4"></i>
              </button>
            </div>
            <div>
              <div class="text-[10px] font-extrabold uppercase text-mutedBrown">${escapeHtml(c.code)}</div>
              <h3 class="font-bold text-base text-espresso mt-0.5">${escapeHtml(c.title)}</h3>
              <p class="text-xs text-mutedBrown mt-1 leading-relaxed">${escapeHtml(c.desc)}</p>
            </div>
            <div class="flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span class="px-2 py-0.5 rounded bg-cream2 border border-espresso/40">${c.level}</span>
              <span class="px-2 py-0.5 rounded bg-cream2 border border-espresso/40">${c.hours}</span>
              <span class="px-2 py-0.5 rounded bg-cream2 border border-espresso/40">${c.lessons}</span>
            </div>
          </div>
          <div class="space-y-2.5 pt-2">
            <div class="flex justify-between text-[11px] font-bold">
              <span class="text-mutedBrown">Overall Progress</span>
              <span class="tabular-nums">${c.progress}% Complete</span>
            </div>
            <div class="w-full h-2 rounded-full bg-cream2 border border-espresso overflow-hidden">
              <div class="h-full bg-gold transition-all duration-300" style="width: ${c.progress}%"></div>
            </div>
            <button type="button" data-course-advance="${c.id}" class="kbu-pill w-full py-2.5 rounded-xl ${c.progress > 0 ? 'bg-espresso text-cream' : 'bg-gold text-espresso'} text-xs font-extrabold uppercase tracking-wider">
              ${c.progress >= 100 ? '✓ Completed (Review)' : c.progress > 0 ? 'Continue Learning →' : 'Start Learning →'}
            </button>
          </div>
        </article>
      `).join('');
      safeIcons();
    }

    function renderLibrary() {
      const q = (document.getElementById('library-search').value || '').trim().toLowerCase();
      const list = state.books.filter(b => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q));
      const grid = document.getElementById('library-grid');
      grid.innerHTML = list.map(b => `
        <article class="kbu-card kbu-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-0.5 rounded-full bg-cream2 border border-espresso text-[10px] font-extrabold uppercase">${escapeHtml(b.category)}</span>
              <span class="w-7 h-7 rounded-full bg-gold border border-espresso flex items-center justify-center"><i data-lucide="bookmark" class="w-3.5 h-3.5"></i></span>
            </div>
            <div class="flex items-center gap-3.5">
              <div class="w-16 h-20 rounded-xl ${b.color} border-2 border-espresso flex items-center justify-center p-2 text-center font-display text-xs leading-tight shrink-0">${escapeHtml(b.title.split(' ').slice(0, 2).join(' '))}</div>
              <div>
                <h3 class="font-bold text-sm text-espresso leading-snug">${escapeHtml(b.title)}</h3>
                <div class="text-xs text-mutedBrown mt-0.5">${escapeHtml(b.author)}</div>
                <div class="text-[11px] text-mutedBrown mt-1">${escapeHtml(b.chapter)}</div>
              </div>
            </div>
          </div>
          <div class="space-y-2.5">
            <div class="flex justify-between text-[11px] font-bold">
              <span class="text-mutedBrown">PROGRESS</span>
              <span class="tabular-nums">${b.progress}% Complete</span>
            </div>
            <div class="w-full h-2 rounded-full bg-cream2 border border-espresso overflow-hidden">
              <div class="h-full bg-gold transition-all duration-300" style="width: ${b.progress}%"></div>
            </div>
            <button type="button" data-read-book="${b.id}" class="kbu-pill w-full py-2 rounded-xl ${b.progress > 0 ? 'bg-gold text-espresso' : 'bg-espresso text-cream'} text-xs font-extrabold uppercase">
              ${b.progress > 0 ? 'Continue Reading →' : 'Start Reading →'}
            </button>
          </div>
        </article>
      `).join('');
      safeIcons();
    }

    function renderInvoices() {
      const tbody = document.getElementById('invoices-tbody');
      tbody.innerHTML = state.invoices.map(inv => `
        <tr>
          <td class="py-3 pr-4 font-mono font-bold text-espresso">${escapeHtml(inv.id)}</td>
          <td class="py-3 pr-4 font-semibold">${escapeHtml(inv.desc)}</td>
          <td class="py-3 pr-4 text-mutedBrown">${escapeHtml(inv.date)}</td>
          <td class="py-3 pr-4 font-bold tabular-nums">${escapeHtml(inv.amount)}</td>
          <td class="py-3 pr-4"><span class="px-2 py-0.5 rounded-full bg-cream2 border border-espresso text-[10px] font-extrabold">${escapeHtml(inv.status)}</span></td>
          <td class="py-3 text-right">
            <button type="button" data-receipt-id="${inv.id}" class="px-3 py-1 rounded-full bg-white border border-espresso hover:bg-gold text-[11px] font-bold">Receipt</button>
          </td>
        </tr>
      `).join('');
    }

    // ==================== AI CHAT HANDLER ====================
    function appendChatMessage(userText) {
      const thread = document.getElementById('chat-messages');
      const userDiv = document.createElement('div');
      userDiv.className = 'kbu-card-gold rounded-2xl p-4 ml-auto max-w-xl';
      userDiv.innerHTML = `<div class="text-[10px] font-extrabold uppercase tracking-wider text-espresso/75 mb-1">Student Prompt · Just now</div><p class="text-sm font-semibold text-espresso">${escapeHtml(userText)}</p>`;
      thread.appendChild(userDiv);

      const lower = userText.toLowerCase();
      let replyTitle = 'KBU COPILOT RESPONSE';
      let replyBody = '';

      if (/cover letter|cv|resume/.test(lower)) {
        replyTitle = 'BILINGUAL COVER LETTER DRAFT (EN / TH)';
        replyBody = `<strong>Subject:</strong> Application for Frontend &amp; AI Intern (3-Credit KBU MoU Track)<br><br>Dear Hiring Team at Agoda Services Co., Ltd.,<br>I am a Computer Science student at Kasem Bundit University (GPA 3.42, 96 credits completed, INT-302 pre-approved). My hands-on experience in React, TypeScript, and Python aligns directly with your booking portal team.<br><br><em>ภาษาไทย:</em> เรียนทีมสรรหาบุคลากร บริษัท อโกด้า เซอร์วิสเซส จำกัด กระผมนักศึกษาสาขาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยเกษมบัณฑิต พร้อมเข้าฝึกงานสหกิจศึกษา 3 หน่วยกิตครับ`;
      } else if (/rule|gpa|hour|int-302|credit/.test(lower)) {
        replyTitle = 'KBU INT-302 ACADEMIC RULES SUMMARY';
        replyBody = `• <strong>Minimum Credits:</strong> 90 credits completed (You have 96 ✓)<br>• <strong>Minimum GPA:</strong> 2.00 cumulative (You have 3.42 ✓)<br>• <strong>Required Hours:</strong> 240–320 on-site/hybrid internship hours<br>• <strong>Approval:</strong> Dean's Office digital dispatch via KBU Copilot takes &lt; 24 hours.`;
      } else {
        replyTitle = 'AI CAMPUS ADVISOR · MATCHED INSIGHT';
        replyBody = `Analyzed against KBU Registrar Regulations 2569: You are pre-cleared for <strong>4 verified Bangkok internships</strong> (Agoda, LINE MAN Wongnai, TechCorp TH, Bangkok FinTech) with up to <strong>฿18,000/month</strong> stipend and guaranteed 3-credit transfer.`;
      }

      const botDiv = document.createElement('div');
      botDiv.className = 'kbu-card rounded-3xl p-5 space-y-2';
      botDiv.innerHTML = `<div class="font-display text-xl text-espresso uppercase">${replyTitle}</div><div class="text-xs sm:text-sm text-espresso/90 leading-relaxed">${replyBody}</div>`;
      thread.appendChild(botDiv);
      botDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // ==================== BILINGUAL TOGGLE ====================
    function applyLanguage() {
      const isTH = state.lang === 'TH';
      document.getElementById('lang-label').textContent = isTH ? 'TH | EN' : 'EN | TH';
      const dict = {
        nav_overview: isTH ? 'หน้าหลัก' : 'Dashboard',
        nav_copilot: isTH ? 'ผู้ช่วย AI' : 'AI Copilot',
        nav_internships: isTH ? 'จับคู่ฝึกงาน' : 'Internship Matcher',
        nav_courses: isTH ? 'คอร์สเรียน' : 'Courses',
        nav_library: isTH ? 'คลังหนังสือ' : 'Saved Books',
        nav_billing: isTH ? 'การชำระเงิน' : 'Billing',
        hero_title: isTH ? 'ผู้ช่วย AI เพื่อการเรียนและฝึกงาน KBU' : 'YOUR AI CAMPUS & CAREER COPILOT.',
        hero_sub: isTH
          ? 'ตรวจสอบสิทธิ์ฝึกงาน 3 หน่วยกิต จับคู่ทักษะกับบริษัทพาร์ทเนอร์ในกรุงเทพฯ และปรับเรซูเม่สองภาษาได้ทันที'
          : 'Verify your 3-credit internship eligibility, match your skills with accredited Bangkok tech partners, and optimize your bilingual CV in seconds.'
      };
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (dict[key]) el.textContent = dict[key];
      });
    }

// ==================== INITIALIZATION ====================
    let __kbuCopilotInit = false;
    function initApp() {
      if (__kbuCopilotInit) return;
      __kbuCopilotInit = true;

      loadAccountsFromStorage();
      renderSavedAccounts();
      if (state.currentUser) {
        applyCurrentUserToPortal();
        document.getElementById('auth-screen').classList.add('hidden');
      } else {
        document.getElementById('auth-screen').classList.remove('hidden');
      }

      document.getElementById('create-account-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('acct-name').value.trim();
        const studentId = document.getElementById('acct-student-id').value.trim();
        const email = document.getElementById('acct-email').value.trim();
        const program = document.getElementById('acct-program').value;
        if (!name || !studentId) return;

        const newAcct = {
          id: 'acct-' + Date.now(),
          name,
          studentId,
          email,
          program
        };
        state.accounts.unshift(newAcct);
        document.getElementById('create-account-form').reset();
        renderSavedAccounts();
        signInAccount(newAcct);
      });

      document.getElementById('saved-accounts-list').addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-delete-account]');
        if (delBtn) {
          state.accounts = state.accounts.filter(a => a.id !== delBtn.dataset.deleteAccount);
          saveAccountsToStorage();
          renderSavedAccounts();
          showToast('Account removed', 'Removed from saved quick sign-in list.');
          return;
        }
        const loginBtn = e.target.closest('[data-login-account]');
        if (loginBtn) {
          const acct = state.accounts.find(a => a.id === loginBtn.dataset.loginAccount);
          if (acct) signInAccount(acct);
        }
      });

      document.getElementById('btn-logout-switch').addEventListener('click', signOutToAuth);

      renderTestimonial();
      renderInternships();
      renderCourses();
      renderLibrary();
      renderInvoices();
      safeIcons();

      // All navigation buttons (sidebar, topbar, bento)
      document.querySelectorAll('[data-nav]').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.nav));
      });
      document.getElementById('brand-home-btn').addEventListener('click', () => switchView('overview'));
      document.getElementById('btn-top-ask-ai').addEventListener('click', () => switchView('copilot'));
      document.getElementById('btn-hero-start-match').addEventListener('click', () => switchView('internships'));
      document.getElementById('btn-hero-ask-ai').addEventListener('click', () => switchView('copilot'));
      document.getElementById('btn-instant-cv-check').addEventListener('click', () => {
        switchView('copilot');
        appendChatMessage('Run an instant ATS CV review for my Computer Science internship resume.');
      });

      // Mobile sidebar drawer
      const sidebar = document.getElementById('main-sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      document.getElementById('btn-open-sidebar').addEventListener('click', () => {
        sidebar.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      });
      const closeSidebar = () => {
        sidebar.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      };
      document.getElementById('btn-close-sidebar').addEventListener('click', closeSidebar);
      backdrop.addEventListener('click', closeSidebar);

      // Language toggle
      document.getElementById('btn-lang-toggle').addEventListener('click', () => {
        state.lang = state.lang === 'EN' ? 'TH' : 'EN';
        applyLanguage();
        showToast(state.lang === 'TH' ? 'เปลี่ยนเป็นภาษาไทยแล้ว' : 'Switched to English', 'Bilingual KBU mode active.');
      });

      // Testimonial carousel
      document.getElementById('btn-prev-quote').addEventListener('click', () => {
        state.quoteIndex = (state.quoteIndex - 1 + state.testimonials.length) % state.testimonials.length;
        renderTestimonial();
      });
      document.getElementById('btn-next-quote').addEventListener('click', () => {
        state.quoteIndex = (state.quoteIndex + 1) % state.testimonials.length;
        renderTestimonial();
      });

      // Copilot chat
      document.getElementById('copilot-chat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('copilot-chat-input');
        const val = input.value.trim();
        if (!val) return;
        input.value = '';
        appendChatMessage(val);
      });
      document.querySelectorAll('[data-chat-preset]').forEach(btn => {
        btn.addEventListener('click', () => appendChatMessage(btn.dataset.chatPreset));
      });
      document.getElementById('btn-new-chat').addEventListener('click', () => {
        showToast('New session ready', 'Ask any question about KBU credits or internships.');
        document.getElementById('copilot-chat-input').focus();
      });
      document.getElementById('btn-gen-cover-letter').addEventListener('click', () => {
        openModal('Generated EN/TH Cover Letter', `
          <p class="text-xs font-bold uppercase text-mutedBrown">Tailored for Agoda Services Co., Ltd. · 98% Match</p>
          <div class="p-4 rounded-2xl bg-cream border border-espresso text-xs leading-relaxed">
            Dear Agoda Engineering Hiring Team,<br><br>
            I am ${escapeHtml(state.currentUser ? state.currentUser.name : 'Phone Tay Za')}, a ${escapeHtml(state.currentUser ? state.currentUser.program : 'Computer Science')} student at Kasem Bundit University (GPA 3.42, 96 credits completed, pre-cleared for INT-302 3-credit internship). I build production React, TypeScript, and Python web applications and would love to contribute to your CentralWorld frontend team.<br><br>
            Best regards,<br>${escapeHtml(state.currentUser ? state.currentUser.name : 'Phone Tay Za')} · ${escapeHtml(state.currentUser ? state.currentUser.studentId : '6612-KBU-8821')}
          </div>
        `);
      });
      document.getElementById('btn-download-audit').addEventListener('click', () => {
        showToast('Academic Audit PDF Prepared', 'KBU_INT302_Standing_Audit_2026.pdf ready for Dean sign-off.');
      });

      // Internships filter, sort & actions
      document.querySelectorAll('#intern-filter-pills button').forEach(btn => {
        btn.addEventListener('click', () => {
          state.internFilter = btn.dataset.ifilter;
          document.querySelectorAll('#intern-filter-pills button').forEach(b => {
            b.className = `kbu-pill px-3 py-1.5 rounded-full ${b.dataset.ifilter === state.internFilter ? 'bg-gold' : 'bg-white'} text-espresso text-xs font-bold`;
          });
          renderInternships();
        });
      });
      document.getElementById('sort-intern-match').addEventListener('click', () => {
        state.internSort = 'match';
        document.getElementById('sort-intern-match').className = 'underline text-espresso';
        document.getElementById('sort-intern-stipend').className = 'text-mutedBrown hover:text-espresso';
        renderInternships();
      });
      document.getElementById('sort-intern-stipend').addEventListener('click', () => {
        state.internSort = 'stipend';
        document.getElementById('sort-intern-stipend').className = 'underline text-espresso';
        document.getElementById('sort-intern-match').className = 'text-mutedBrown hover:text-espresso';
        renderInternships();
      });
      document.getElementById('internships-grid').addEventListener('click', (e) => {
        const reqBtn = e.target.closest('[data-intern-req]');
        if (reqBtn) {
          const item = state.internships.find(i => i.id === reqBtn.dataset.internReq);
          if (item) {
            openModal(`${item.title} — Requirements`, `
              <div class="font-bold text-espresso">${escapeHtml(item.company)} · ${escapeHtml(item.location)}</div>
              <p class="text-xs text-mutedBrown">${escapeHtml(item.desc)}</p>
              <ul class="list-disc pl-5 text-xs space-y-1">
                <li>Minimum 90 KBU credits completed (Verified ✓)</li>
                <li>Core stack: ${item.tags.join(', ')}</li>
                <li>Stipend: ฿${item.stipend.toLocaleString()} / month</li>
                <li>Duration: 12–16 weeks (Counts for 3-credit INT-302)</li>
              </ul>
            `);
          }
          return;
        }
        const cvBtn = e.target.closest('[data-intern-cv]');
        if (cvBtn) {
          const item = state.internships.find(i => i.id === cvBtn.dataset.internCv);
          if (item) {
            openModal(`AI Auto-Tailored CV · ${item.company}`, `
              <div class="px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-700 text-emerald-800 text-xs font-bold">ATS Compatibility Score: ${item.match}% (+19% improvement)</div>
              <p class="text-xs text-mutedBrown">Highlighted your matching skills: <strong>${item.tags.join(', ')}</strong> and aligned your KBU capstone metrics for ${escapeHtml(item.company)}.</p>
              <div class="p-3 rounded-xl bg-cream border border-espresso text-xs font-mono">✓ Bilingual EN/TH Header Formatted<br>✓ KBU MoU Fast-Track Code Attached<br>✓ GitHub Portfolio Links Verified</div>
            `);
          }
        }
      });
      document.getElementById('btn-dismiss-tip').addEventListener('click', () => {
        document.getElementById('advising-tip-banner').classList.add('hidden');
      });
      document.getElementById('btn-gen-all-apps').addEventListener('click', () => {
        showToast('4 Application Packets Ready', 'Bilingual CVs & KBU credit letters generated for all 4 matches.');
      });

      // Courses interactions
      document.getElementById('course-search').addEventListener('input', renderCourses);
      document.querySelectorAll('#course-topic-pills button').forEach(btn => {
        btn.addEventListener('click', () => {
          state.courseTopic = btn.dataset.ctopic;
          document.querySelectorAll('#course-topic-pills button').forEach(b => {
            b.className = `kbu-pill px-3.5 py-1.5 rounded-full ${b.dataset.ctopic === state.courseTopic ? 'bg-gold' : 'bg-white'} text-xs font-bold`;
          });
          renderCourses();
        });
      });
      document.getElementById('courses-grid').addEventListener('click', (e) => {
        const bmBtn = e.target.closest('[data-course-bm]');
        if (bmBtn) {
          const c = state.courses.find(x => x.id === bmBtn.dataset.courseBm);
          if (c) {
            c.bookmarked = !c.bookmarked;
            renderCourses();
            showToast(c.bookmarked ? 'Course bookmarked' : 'Bookmark removed', c.title);
          }
          return;
        }
        const advBtn = e.target.closest('[data-course-advance]');
        if (advBtn) {
          const c = state.courses.find(x => x.id === advBtn.dataset.courseAdvance);
          if (c) {
            c.progress = Math.min(100, c.progress + 25);
            state.courseHours += 1;
            renderCourses();
            showToast('Lesson completed (+1 hr)', `${c.title} is now ${c.progress}% complete.`);
          }
        }
      });

      // Library interactions
      document.getElementById('library-search').addEventListener('input', renderLibrary);
      document.getElementById('library-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-read-book]');
        if (btn) {
          const b = state.books.find(x => x.id === btn.dataset.readBook);
          if (b) {
            b.progress = Math.min(100, b.progress + 15);
            renderLibrary();
            openModal(b.title, `
              <div class="text-xs font-bold text-mutedBrown">By ${escapeHtml(b.author)} · ${b.progress}% Complete</div>
              <div class="p-4 rounded-2xl bg-cream border border-espresso text-xs leading-relaxed">
                <strong>AI Chapter Summary (${escapeHtml(b.chapter)}):</strong><br>
                Key concepts distilled into 3 exam-ready takeaways and 5 flashcards synced to your KBU Copilot study queue.
              </div>
            `);
          }
        }
      });

      // Billing interactions
      document.getElementById('btn-upgrade-premium').addEventListener('click', () => {
        if (state.isPremium) {
          showToast('Already on Premium', 'Your Premium Student Pass is active for this semester.');
          return;
        }
        state.isPremium = true;
        document.getElementById('billing-current-plan').textContent = 'Premium Student Pass';
        document.getElementById('billing-credits-text').textContent = 'Unlimited AI Credits';
        document.getElementById('billing-credits-bar').style.width = '100%';
        document.getElementById('billing-next-date').textContent = 'May 15, 2027';
        document.getElementById('btn-upgrade-premium').textContent = '✓ Premium Active';
        state.invoices.unshift({ id: 'TXN-999', desc: 'Premium Student Pass · Spring 2026', date: 'Nov 30, 2026', amount: '฿199.00', status: 'PAID' });
        renderInvoices();
        showToast('Upgraded to Premium Pass!', 'Unlimited AI credits & priority MoU referrals unlocked.');
      });

      document.getElementById('invoices-tbody').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-receipt-id]');
        if (btn) {
          const inv = state.invoices.find(x => x.id === btn.dataset.receiptId);
          if (inv) {
            openModal(`Official KBU Receipt · ${inv.id}`, `
              <div class="p-4 rounded-2xl bg-cream border border-espresso text-xs space-y-1.5 font-mono">
                <div><strong>Issuer:</strong> Kasem Bundit University Bursar Gateway</div>
                <div><strong>Student:</strong> ${escapeHtml(state.currentUser ? state.currentUser.name : 'Phone Tay Za')} (${escapeHtml(state.currentUser ? state.currentUser.studentId : '6612-KBU-8821')})</div>
                <div><strong>Description:</strong> ${escapeHtml(inv.desc)}</div>
                <div><strong>Date:</strong> ${escapeHtml(inv.date)}</div>
                <div><strong>Amount Paid:</strong> ${escapeHtml(inv.amount)} (${escapeHtml(inv.status)})</div>
              </div>
            `);
          }
        }
      });

      document.getElementById('btn-export-csv').addEventListener('click', () => {
        const csv = 'Transaction ID,Description,Date,Amount,Status\n' + state.invoices.map(i => `${i.id},"${i.desc}","${i.date}",${i.amount},${i.status}`).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kbu_copilot_invoices.csv';
        a.click();
        URL.revokeObjectURL(url);
        showToast('CSV Exported', 'Downloaded kbu_copilot_invoices.csv');
      });

      // Modal close handlers
      document.getElementById('btn-close-modal').addEventListener('click', closeModal);
      document.getElementById('btn-modal-done').addEventListener('click', closeModal);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
