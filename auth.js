// ============================================================
// ah.th MASTER VIP AUTHENTICATION — auth.js
// Exclusive Master Email: deol12309@gmail.com
// 100% Lifetime Free Unlimited Access License
// ============================================================

(function() {
  const MASTER_EMAIL = 'deol12309@gmail.com';

  function initVIPAuth() {
    // Set default master owner email in storage
    let storedEmail = localStorage.getItem('tanya_owner_email');
    if (!storedEmail) {
      storedEmail = MASTER_EMAIL;
      localStorage.setItem('tanya_owner_email', MASTER_EMAIL);
    }

    injectVIPBadge();
    injectVIPModal();
  }

  function injectVIPBadge() {
    const logoTagline = document.querySelector('.logo-tagline');
    if (logoTagline && !document.getElementById('vipBadge')) {
      const badge = document.createElement('span');
      badge.id = 'vipBadge';
      badge.style.cssText = `
        background: linear-gradient(135deg, #ffd700, #ff9900);
        color: #000;
        font-weight: 800;
        font-size: 0.72rem;
        padding: 2px 8px;
        border-radius: 100px;
        margin-left: 8px;
        box-shadow: 0 0 10px rgba(255, 215, 0, 0.6);
        cursor: pointer;
      `;
      badge.textContent = '👑 VIP FREE: deol12309@gmail.com';
      badge.onclick = openVIPModal;
      logoTagline.parentNode.appendChild(badge);
    }
  }

  function injectVIPModal() {
    if (document.getElementById('vipModal')) return;

    const html = `
    <div class="modal-overlay" id="vipModal">
      <div class="modal-box" style="max-width:520px; border:2px solid #ffd700; background:linear-gradient(135deg, rgba(20, 15, 5, 0.98), rgba(40, 30, 10, 0.98));">
        <div class="modal-header" style="border-bottom:1px solid rgba(255,215,0,0.3); padding-bottom:14px;">
          <div class="modal-title" style="color:#ffd700; font-size:1.3rem;">
            👑 Master Owner License & Free Access
          </div>
          <button class="modal-close" id="closeVipModal">✕</button>
        </div>

        <div class="modal-body" style="padding:20px 24px; text-align:center;">
          <div style="font-size:3rem; margin-bottom:10px;">🌟</div>
          <h3 style="color:#ffd700; font-size:1.3rem; margin-bottom:6px;">ah.th Private License</h3>
          <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:16px; line-height:1.5;">
            Yeh AI software 100% Free hai specifically master email:
          </p>

          <div style="background:rgba(255,215,0,0.12); border:1.5px solid #ffd700; border-radius:14px; padding:12px 18px; color:#ffd700; font-weight:800; font-size:1.1rem; margin-bottom:20px; letter-spacing:0.5px;">
            ✉️ deol12309@gmail.com
          </div>

          <div style="text-align:left; background:rgba(255,255,255,0.03); border-radius:14px; padding:14px 18px; margin-bottom:20px; font-size:0.85rem; color:var(--text-muted); line-height:1.7;">
            ✅ <strong>100% Free Lifetime Access</strong>: All Features Unlocked<br>
            ✅ <strong>AI Video & VFX Studio</strong>: Gen-3 Runway, Sora, Blender, After Effects<br>
            ✅ <strong>Zero-Investment Real Money Generator</strong>: Fiverr, YouTube Shorts AI, Outlier<br>
            ✅ <strong>Deep Companion & Memory</strong>: Akela Pan Ka Sahara mode<br>
            ✅ <strong>3D Universe & Voice Control</strong>: Unlimited STT & TTS
          </div>

          <button class="save-btn" id="confirmVipBtn" style="background:linear-gradient(135deg, #ffd700, #ff9900); color:#000; font-weight:800; font-size:1rem;">
            ✅ Verified Free Master Access (deol12309@gmail.com)
          </button>
        </div>
      </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);

    document.getElementById('closeVipModal')?.addEventListener('click', () => {
      document.getElementById('vipModal').classList.remove('active');
    });

    document.getElementById('confirmVipBtn')?.addEventListener('click', () => {
      document.getElementById('vipModal').classList.remove('active');
      if (window.showToast) window.showToast('👑 Master VIP License Verified: deol12309@gmail.com! 100% Free!');
    });
  }

  function openVIPModal() {
    const modal = document.getElementById('vipModal');
    if (modal) modal.classList.add('active');
  }

  document.addEventListener('DOMContentLoaded', initVIPAuth);

})();
