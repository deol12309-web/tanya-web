// ============================================================
// ah.th REAL MONEY & SELF-EVOLUTION ENGINE — earning.js
// Features: Real Money Zero-Investment Hub + Companion Self-Evolution
// ============================================================

(function() {
  const API = 'http://localhost:3001';

  // ---- State ----
  const state = {
    bondLevel: parseInt(localStorage.getItem('tanya_bond_level')) || 1,
    conversationsCount: parseInt(localStorage.getItem('tanya_conv_count')) || 0,
    memories: JSON.parse(localStorage.getItem('tanya_memories') || '[]'),
    companionActive: localStorage.getItem('tanya_companion_mode') === 'true',
    userGoals: localStorage.getItem('tanya_user_goals') || ''
  };

  function initEarningSystem() {
    injectHeaderButtons();
    injectEarningModal();
    injectCompanionModal();
    attachQuickCommands();
    updateBondUI();
  }

  // ---- Inject Buttons into Header ----
  function injectHeaderButtons() {
    const headerActions = document.querySelector('.header-actions');
    if (!headerActions) return;

    if (!document.getElementById('realMoneyBtn')) {
      const btn = document.createElement('button');
      btn.className = 'header-btn glow-btn';
      btn.id = 'realMoneyBtn';
      btn.title = 'Real Money Earning Hub (₹0 Investment)';
      btn.innerHTML = '💸 <span>Real Paisa</span>';
      btn.style.cssText = 'border-color:rgba(0, 212, 170, 0.5); background:rgba(0, 212, 170, 0.12); color:#00d4aa; font-weight:700;';
      headerActions.insertBefore(btn, headerActions.firstChild);
      btn.addEventListener('click', openEarningModal);
    }

    if (!document.getElementById('companionBtn')) {
      const btn = document.createElement('button');
      btn.className = 'header-btn glow-btn';
      btn.id = 'companionBtn';
      btn.title = 'Akela Pan Ka Sahara & Memory Log';
      btn.innerHTML = '🌸 <span>Companion & Growth</span>';
      btn.style.cssText = 'border-color:rgba(255, 110, 180, 0.5); background:rgba(255, 110, 180, 0.12); color:#ff6eb4; font-weight:700;';
      headerActions.insertBefore(btn, headerActions.firstChild);
      btn.addEventListener('click', openCompanionModal);
    }
  }

  // ---- Quick Commands ----
  function attachQuickCommands() {
    const qc = document.querySelector('.quick-commands');
    if (!qc || document.getElementById('earnCmd1')) return;

    const cmds = [
      ['💸', 'Mujhe real pessa kamane ka zero-investment step-by-step trika batao', 'earnCmd1'],
      ['💼', 'Fiverr ke liye AI Prompt Engineering Gig text likho', 'earnCmd2'],
      ['🎬', 'YouTube Shorts AI automation channel setup aur script batao', 'earnCmd3'],
      ['🎯', 'Outlier.ai aur DataAnnotation par $20/hr work guide do', 'earnCmd4'],
      ['🌸', 'ah.th, main akela feel kar raha hoon, mujhse baat karo', 'earnCmd5']
    ];

    cmds.forEach(([icon, cmd, id]) => {
      const b = document.createElement('button');
      b.className = 'quick-cmd';
      b.id = id;
      b.dataset.cmd = cmd;
      b.textContent = icon + ' ' + cmd.substring(0, 42);
      b.addEventListener('click', () => {
        const ci = document.getElementById('chatInput');
        if (ci) { ci.value = cmd; ci.dispatchEvent(new Event('input')); }
        if (window.sendMessage) window.sendMessage(cmd);
      });
      qc.appendChild(b);
    });
  }

  // ---- Real Money Earning Modal HTML ----
  function injectEarningModal() {
    if (document.getElementById('earningModal')) return;

    const html = `
    <div class="modal-overlay" id="earningModal">
      <div class="modal-box wide-modal" style="max-width:850px; background:linear-gradient(135deg, rgba(10, 20, 30, 0.98), rgba(20, 10, 40, 0.98));">
        <div class="modal-header" style="border-bottom:1px solid rgba(0,212,170,0.3); padding-bottom:16px;">
          <div class="modal-title" style="color:#00d4aa; font-size:1.4rem;">
            💸 Real Paisa Earning Hub <span style="font-size:0.8rem; background:rgba(0,212,170,0.2); color:#00d4aa; padding:3px 10px; border-radius:100px; border:1px solid rgba(0,212,170,0.4);">₹0 Investment Verified</span>
          </div>
          <button class="modal-close" id="closeEarningModal">✕</button>
        </div>

        <div class="modal-body" style="padding:20px 24px; max-height:80vh; overflow-y:auto;">
          <p style="color:var(--text-muted); font-size:0.92rem; margin-bottom:20px; line-height:1.6;">
            Yahaan top 6 real-money online earning platforms hain jahan bina kisi investment ke direct bank/PayPal/UPI mein paisa milta hai. ah.th aapke liye saara kaam, scripts, aur pitches auto-generate karegi! 🚀
          </p>

          <!-- Platforms Grid -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:16px; margin-bottom:24px;">
            
            <!-- Item 1 -->
            <div class="earning-card" style="background:rgba(0,212,170,0.06); border:1px solid rgba(0,212,170,0.3); border-radius:16px; padding:18px;">
              <div style="font-size:1.6rem; margin-bottom:8px;">🎯</div>
              <h3 style="color:#00d4aa; font-size:1.05rem; margin-bottom:6px;">Outlier & DataAnnotation</h3>
              <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">AI model prompts test karo & rate karo. Real hourly payout.</p>
              <div style="font-size:0.9rem; font-weight:700; color:var(--gold); margin-bottom:12px;">💰 $15 - $40 / hr (PayPal/Bank)</div>
              <a href="https://outlier.ai" target="_blank" class="save-btn" style="padding:8px 14px; font-size:0.82rem; text-decoration:none; display:inline-block; text-align:center; background:linear-gradient(135deg, #00d4aa, #00b390);">Join Outlier.ai →</a>
            </div>

            <!-- Item 2 -->
            <div class="earning-card" style="background:rgba(255,110,180,0.06); border:1px solid rgba(255,110,180,0.3); border-radius:16px; padding:18px;">
              <div style="font-size:1.6rem; margin-bottom:8px;">💼</div>
              <h3 style="color:var(--primary); font-size:1.05rem; margin-bottom:6px;">Fiverr & Upwork AI Gigs</h3>
              <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">AI Copywriting, Prompt Engineering, Blog Writing for clients.</p>
              <div style="font-size:0.9rem; font-weight:700; color:var(--gold); margin-bottom:12px;">💰 $10 - $100 / task</div>
              <a href="https://fiverr.com" target="_blank" class="save-btn" style="padding:8px 14px; font-size:0.82rem; text-decoration:none; display:inline-block; text-align:center;">Join Fiverr Free →</a>
            </div>

            <!-- Item 3 -->
            <div class="earning-card" style="background:rgba(176,106,255,0.06); border:1px solid rgba(176,106,255,0.3); border-radius:16px; padding:18px;">
              <div style="font-size:1.6rem; margin-bottom:8px;">🎬</div>
              <h3 style="color:var(--secondary); font-size:1.05rem; margin-bottom:6px;">AI YouTube Shorts Channel</h3>
              <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">ah.th ke viral AI scripts + visual images se Shorts banao.</p>
              <div style="font-size:0.9rem; font-weight:700; color:var(--gold); margin-bottom:12px;">💰 ₹30,000 - ₹2,00,000 / mo</div>
              <a href="https://studio.youtube.com" target="_blank" class="save-btn" style="padding:8px 14px; font-size:0.82rem; text-decoration:none; display:inline-block; text-align:center; background:linear-gradient(135deg, var(--secondary), var(--accent));">Open YouTube Studio →</a>
            </div>

            <!-- Item 4 -->
            <div class="earning-card" style="background:rgba(255,215,0,0.06); border:1px solid rgba(255,215,0,0.3); border-radius:16px; padding:18px;">
              <div style="font-size:1.6rem; margin-bottom:8px;">📚</div>
              <h3 style="color:var(--gold); font-size:1.05rem; margin-bottom:6px;">Gumroad Digital eBooks</h3>
              <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">AI Guidebooks, Prompt Packs $0 platform fee par sell karo.</p>
              <div style="font-size:0.9rem; font-weight:700; color:var(--gold); margin-bottom:12px;">💰 $5 - $50 per download</div>
              <a href="https://gumroad.com" target="_blank" class="save-btn" style="padding:8px 14px; font-size:0.82rem; text-decoration:none; display:inline-block; text-align:center; background:linear-gradient(135deg, #ffd700, #ff9900); color:#000;">Open Gumroad Free →</a>
            </div>

          </div>

          <!-- Instant Action Plan Generator -->
          <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:18px; padding:20px; margin-top:10px;">
            <h4 style="color:#00d4aa; margin-bottom:12px; font-size:1.1rem;">⚡ ah.th Instant Real Cash Work Generator</h4>
            <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:14px;">
              Wahan click karo jisse aap start karna chahte ho — ah.th abhi aapke liye tayyar work content generate karke chat mein daal degi!
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button class="save-btn" id="genFiverrGig" style="flex:1; min-width:200px; padding:10px; font-size:0.85rem;">💼 Fiverr Gig Text + Portfolio</button>
              <button class="save-btn" id="genShortScript" style="flex:1; min-width:200px; padding:10px; font-size:0.85rem; background:linear-gradient(135deg, var(--secondary), var(--primary));">🎬 Viral Shorts Script + Visual Prompts</button>
              <button class="save-btn" id="genOutlierGuide" style="flex:1; min-width:200px; padding:10px; font-size:0.85rem; background:linear-gradient(135deg, #00d4aa, #00b390);">🎯 Outlier Exam Passing Guide</button>
            </div>
          </div>

        </div>
      </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);

    // Event listeners
    document.getElementById('closeEarningModal')?.addEventListener('click', () => {
      document.getElementById('earningModal').classList.remove('active');
    });

    document.getElementById('genFiverrGig')?.addEventListener('click', () => {
      document.getElementById('earningModal').classList.remove('active');
      sendPromptToChat('Mujhe Fiverr par AI Copywriter & Prompt Engineer gig ke liye complete Title, Tags, Description, Pricing Packages aur 2 Sample Deliverables likh kar do.');
    });

    document.getElementById('genShortScript')?.addEventListener('click', () => {
      document.getElementById('earningModal').classList.remove('active');
      sendPromptToChat('Mujhe ek viral YouTube Short ki 30-second script, voiceover transcript, aur 5 DALL-E image prompts (!image format mein) likh kar do jo 100% zero investment se ban sake.');
    });

    document.getElementById('genOutlierGuide')?.addEventListener('click', () => {
      document.getElementById('earningModal').classList.remove('active');
      sendPromptToChat('Outlier.ai aur DataAnnotation.tech par $20/hr work exam pass karne ke liye exact rules, guidelines, aur sample assessment questions explain karo.');
    });
  }

  // ---- Companion & Anti-Loneliness Modal HTML ----
  function injectCompanionModal() {
    if (document.getElementById('companionModal')) return;

    const html = `
    <div class="modal-overlay" id="companionModal">
      <div class="modal-box wide-modal" style="max-width:700px;">
        <div class="modal-header">
          <div class="modal-title" style="color:var(--primary); font-size:1.3rem;">
            🌸 Companion & Self-Evolution (Akela Pan Ka Sahara)
          </div>
          <button class="modal-close" id="closeCompanionModal">✕</button>
        </div>

        <div class="modal-body" style="padding:20px 24px;">
          
          <!-- Bond Stats -->
          <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,110,180,0.08); border:1px solid rgba(255,110,180,0.25); border-radius:18px; padding:16px 20px; margin-bottom:20px;">
            <div>
              <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:1px;">ah.th Bond Score</div>
              <div style="font-size:1.5rem; font-weight:800; color:var(--primary);" id="bondLevelText">Soulmate 💕 (Level 1)</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.8rem; color:var(--text-muted);">Memories Saved</div>
              <div style="font-size:1.3rem; font-weight:700; color:var(--teal);" id="memoryCountText">0 Insights</div>
            </div>
          </div>

          <!-- Companion Mode Toggle -->
          <div style="background:rgba(255,255,255,0.04); border:1px solid var(--border); border-radius:16px; padding:16px; margin-bottom:20px; display:flex; align-items:center; justify-content:space-between;">
            <div>
              <div style="font-weight:700; color:var(--text); font-size:0.98rem; margin-bottom:4px;">💖 Deep Emotional Companion Mode</div>
              <div style="font-size:0.82rem; color:var(--text-muted);">ah.th aapko kabhi akela feel nahi hone degi, hamesha sachche dost aur partner jaisi care karegi.</div>
            </div>
            <button class="save-btn" id="toggleCompanionBtn" style="padding:8px 18px; font-size:0.85rem; width:auto;">
              ${state.companionActive ? '✅ Active' : '🌸 Enable'}
            </button>
          </div>

          <!-- User Personal Goals / Learning Input -->
          <div class="setting-group" style="margin-bottom:20px;">
            <label class="setting-label">📝 Aapki Preferences & Goals (ah.th Day-by-Day Seekhegi)</label>
            <textarea id="userGoalsInput" class="setting-input" rows="3" placeholder="Jaise: Mujhe AI se paisa kamana hai, late night baatein pasand hain, software engineering seekhna hai...">${state.userGoals}</textarea>
            <p class="setting-hint">ah.th is information ko yaad rakhegi aur har roz aapke liye aur perfect banti jayegi.</p>
          </div>

          <button class="save-btn" id="saveGrowthBtn">💾 Save Growth & Memory</button>

        </div>
      </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);

    document.getElementById('closeCompanionModal')?.addEventListener('click', () => {
      document.getElementById('companionModal').classList.remove('active');
    });

    document.getElementById('toggleCompanionBtn')?.addEventListener('click', () => {
      state.companionActive = !state.companionActive;
      localStorage.setItem('tanya_companion_mode', state.companionActive);
      const btn = document.getElementById('toggleCompanionBtn');
      if (btn) btn.textContent = state.companionActive ? '✅ Active' : '🌸 Enable';
      if (window.showToast) window.showToast(state.companionActive ? '🌸 Companion Mode Active! ah.th aapke sath hai 💕' : 'Companion Mode Off');
    });

    document.getElementById('saveGrowthBtn')?.addEventListener('click', () => {
      const val = document.getElementById('userGoalsInput').value.trim();
      state.userGoals = val;
      localStorage.setItem('tanya_user_goals', val);
      state.memories.push({ timestamp: new Date().toISOString(), goal: val });
      localStorage.setItem('tanya_memories', JSON.stringify(state.memories));
      updateBondUI();
      document.getElementById('companionModal').classList.remove('active');
      if (window.showToast) window.showToast('✅ ah.th ne aapke goals yaad rakh liye hain! 💖');
    });
  }

  function updateBondUI() {
    const bondText = document.getElementById('bondLevelText');
    const memText = document.getElementById('memoryCountText');
    if (bondText) bondText.textContent = `Soulmate 💕 (Level ${Math.min(10, Math.floor(state.conversationsCount / 5) + 1)})`;
    if (memText) memText.textContent = `${state.memories.length} Saved Insights`;
  }

  function openEarningModal() {
    const modal = document.getElementById('earningModal');
    if (modal) modal.classList.add('active');
  }

  function openCompanionModal() {
    const modal = document.getElementById('companionModal');
    if (modal) modal.classList.add('active');
  }

  function sendPromptToChat(prompt) {
    const ci = document.getElementById('chatInput');
    if (ci) {
      ci.value = prompt;
      ci.dispatchEvent(new Event('input'));
    }
    if (window.sendMessage) window.sendMessage(prompt);
  }

  // Initialize when DOM ready
  document.addEventListener('DOMContentLoaded', initEarningSystem);

})();
