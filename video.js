// ah.th VIDEO STUDIO — video.js
// Injected into main page for Video AI capabilities
// Runway ML + Pika + Luma + D-ID + VFX Generation

(function() {
  const API = 'http://localhost:3001';

  // ============================================================
  // VIDEO STUDIO UI INJECTION
  // ============================================================
  
  function injectVideoStudio() {
    // Add Video button to header
    const headerActions = document.querySelector('.header-actions');
    if (headerActions && !document.getElementById('videoBtn')) {
      const btn = document.createElement('button');
      btn.className = 'header-btn glow-btn';
      btn.id = 'videoBtn';
      btn.title = 'AI Video Studio';
      btn.innerHTML = '🎬';
      btn.style.cssText = 'border-color:rgba(255,100,100,0.4);';
      headerActions.insertBefore(btn, headerActions.firstChild);
      btn.addEventListener('click', openVideoStudio);
    }

    // Add quick commands for video
    const qc = document.querySelector('.quick-commands');
    if (qc && !document.getElementById('vidCmd1')) {
      const cmds = [
        ['🎬', 'Ek cinematic Bollywood-style love story ka video script likho', 'vidCmd1'],
        ['✨', '!vfx explosion scene, After Effects mein step-by-step', 'vidCmd2'],
        ['🎬', 'Ek viral YouTube short ka concept aur script banao', 'vidCmd3'],
      ];
      cmds.forEach(([icon, cmd, id]) => {
        const b = document.createElement('button');
        b.className = 'quick-cmd'; b.id = id;
        b.dataset.cmd = cmd;
        b.textContent = icon + ' ' + cmd.substring(0, 40);
        b.addEventListener('click', () => {
          const ci = document.getElementById('chatInput');
          if (ci) { ci.value = cmd; ci.dispatchEvent(new Event('input')); }
          if (window.sendMessage) window.sendMessage(cmd);
        });
        qc.appendChild(b);
      });
    }

    // Add Video Studio modal to body
    if (!document.getElementById('videoStudioModal')) {
      document.body.insertAdjacentHTML('beforeend', getVideoStudioHTML());
      attachVideoEvents();
    }
  }

  // ============================================================
  // VIDEO STUDIO MODAL HTML
  // ============================================================

  function getVideoStudioHTML() {
    return `
<div class="modal-overlay" id="videoStudioModal">
  <div class="modal-box" style="max-width:780px;width:95vw">
    <div class="modal-header">
      <div class="modal-title">🎬 ah.th Video Studio</div>
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:.72rem;color:var(--teal);font-weight:700">Runway • Pika • Luma • D-ID • Sora</span>
        <button class="modal-close" id="closeVideoModal">✕</button>
      </div>
    </div>
    <div class="modal-body">
      <!-- TABS -->
      <div class="tabs-row" style="overflow-x:auto">
        <button class="tab-btn active" data-vtab="generate">🎬 Generate</button>
        <button class="tab-btn" data-vtab="script">📝 Script</button>
        <button class="tab-btn" data-vtab="storyboard">🖼️ Storyboard</button>
        <button class="tab-btn" data-vtab="vfx">✨ VFX</button>
        <button class="tab-btn" data-vtab="platforms">🌐 Platforms</button>
      </div>

      <!-- GENERATE TAB -->
      <div class="vtab-content active" id="vtab-generate">
        <div class="setting-group">
          <label class="setting-label">✍️ Video Prompt <span class="badge-pill">AI will enhance it</span></label>
          <textarea id="videoPrompt" class="setting-input" rows="3" placeholder="Ek cinematic slow-motion butterfly flying through a magical forest with golden light rays..."></textarea>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <div class="setting-group" style="flex:1;min-width:120px">
            <label class="setting-label">🤖 Platform</label>
            <select id="videoPlatform" class="setting-input">
              <option value="runway">Runway ML Gen-3</option>
              <option value="pika">Pika Labs</option>
              <option value="luma">Luma Dream Machine</option>
              <option value="did">D-ID Talking Avatar</option>
            </select>
          </div>
          <div class="setting-group" style="flex:1;min-width:100px">
            <label class="setting-label">⏱️ Duration</label>
            <select id="videoDuration" class="setting-input">
              <option value="3">3 sec (Quick)</option>
              <option value="5" selected>5 sec</option>
              <option value="10">10 sec</option>
            </select>
          </div>
          <div class="setting-group" style="flex:1;min-width:120px">
            <label class="setting-label">📐 Ratio</label>
            <select id="videoRatio" class="setting-input">
              <option value="1280:720">16:9 Landscape</option>
              <option value="720:1280">9:16 Vertical</option>
              <option value="1:1">1:1 Square</option>
              <option value="2.39:1">2.39:1 Cinemascope</option>
            </select>
          </div>
        </div>
        
        <div class="setting-group">
          <label class="setting-label">🎬 Style Presets</label>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${['🎭 Cinematic','⚡ Action','🌊 Slow-mo','✨ Fantasy','🚀 Sci-fi','🎨 Animated','📸 Documentary','🌃 Noir'].map(s => 
              `<button class="news-pill video-style-btn" data-style="${s}">${s}</button>`
            ).join('')}
          </div>
        </div>

        <button class="save-btn" id="enhancePromptBtn" style="background:linear-gradient(135deg,#00d4ff,#0066ff);margin-bottom:8px">
          ✨ AI se Prompt Enhance Karo (Free)
        </button>
        <button class="save-btn" id="generateVideoBtn">
          🎬 Generate Video
        </button>

        <div id="videoResult" style="display:none;margin-top:14px">
          <div id="videoPreview" style="border-radius:12px;overflow:hidden;background:#000;aspect-ratio:16/9;display:flex;align-items:center;justify-content:center">
            <video id="resultVideo" controls style="width:100%;border-radius:12px;display:none"></video>
            <div id="videoDemoMsg" style="text-align:center;padding:20px;color:var(--muted)"></div>
          </div>
          <div style="margin-top:10px">
            <div id="enhancedPromptBox" style="background:rgba(0,212,170,.07);border:1px solid rgba(0,212,170,.2);border-radius:10px;padding:12px;font-size:.82rem;line-height:1.6;display:none"></div>
          </div>
        </div>
      </div>

      <!-- SCRIPT TAB -->
      <div class="vtab-content" id="vtab-script">
        <div class="setting-group">
          <label class="setting-label">💡 Video Concept</label>
          <textarea id="scriptConcept" class="setting-input" rows="3" placeholder="Ek superhero film ka opening scene jo audience ko emotionally connect kare..."></textarea>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <div class="setting-group" style="flex:1">
            <label class="setting-label">🎭 Genre</label>
            <select id="scriptGenre" class="setting-input">
              <option>Action</option><option>Romance</option><option>Thriller</option>
              <option>Comedy</option><option>Drama</option><option>Horror</option>
              <option>Sci-Fi</option><option>Fantasy</option><option>Documentary</option>
              <option>Music Video</option><option>YouTube Short</option>
              <option>Instagram Reel</option><option>Commercial/Ad</option>
            </select>
          </div>
          <div class="setting-group" style="flex:1">
            <label class="setting-label">⏱️ Duration</label>
            <select id="scriptDuration" class="setting-input">
              <option>15 seconds (Reel)</option>
              <option>30 seconds (Ad)</option>
              <option>60 seconds (Short)</option>
              <option>3 minutes (YouTube)</option>
              <option>10 minutes</option>
              <option>Full Feature Film Script</option>
            </select>
          </div>
          <div class="setting-group" style="flex:1">
            <label class="setting-label">🎨 Style</label>
            <select id="scriptStyle" class="setting-input">
              <option>Hollywood Blockbuster</option>
              <option>Bollywood</option>
              <option>Korean Drama</option>
              <option>Independent Film</option>
              <option>Animation/Pixar</option>
              <option>Documentary</option>
              <option>Viral Social Media</option>
            </select>
          </div>
        </div>
        <button class="save-btn" id="generateScriptBtn">📝 AI Script Generate Karo (GPT-4o)</button>
        <div id="scriptResult" style="display:none;margin-top:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <span style="font-weight:700;color:var(--p)">🎬 Generated Script</span>
            <button class="msg-action-btn" id="copyScriptBtn">📋 Copy</button>
          </div>
          <div id="scriptContent" style="background:rgba(0,0,0,.4);border:1px solid var(--border);border-radius:12px;padding:16px;max-height:380px;overflow-y:auto;font-size:.83rem;line-height:1.7;white-space:pre-wrap;font-family:monospace"></div>
        </div>
      </div>

      <!-- STORYBOARD TAB -->
      <div class="vtab-content" id="vtab-storyboard">
        <div class="setting-group">
          <label class="setting-label">🖼️ Shot Descriptions (Ek ek line mein)</label>
          <textarea id="storyboardShots" class="setting-input" rows="5"
            placeholder="Wide establishing shot of Mumbai city at sunset with golden hour lighting&#10;Close-up of hero's determined face with bokeh background&#10;Action shot of car chase through narrow streets, motion blur&#10;Emotional close-up of tear running down face, rain in background"></textarea>
        </div>
        <div class="setting-group">
          <label class="setting-label">🎨 Storyboard Style</label>
          <select id="storyboardStyle" class="setting-input">
            <option>cinematic film storyboard, professional sketch</option>
            <option>manga/anime storyboard style</option>
            <option>painted storyboard, warm colors</option>
            <option>photorealistic concept art</option>
            <option>noir black and white sketch</option>
          </select>
        </div>
        <button class="save-btn" id="generateStoryboardBtn">🖼️ Generate Storyboard with DALL-E 3</button>
        <div id="storyboardResult" style="display:none;margin-top:12px">
          <div id="storyboardGrid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"></div>
        </div>
      </div>

      <!-- VFX TAB -->
      <div class="vtab-content" id="vtab-vfx">
        <div class="setting-group">
          <label class="setting-label">✨ Scene Description</label>
          <textarea id="vfxScene" class="setting-input" rows="2" placeholder="Hero flies through city at night with energy trails behind..."></textarea>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <div class="setting-group" style="flex:1">
            <label class="setting-label">🛠️ VFX Software</label>
            <select id="vfxSoftware" class="setting-input">
              <option value="After Effects">After Effects + Element 3D</option>
              <option value="Blender">Blender (VFX + Cycles)</option>
              <option value="Nuke">Nuke (Compositing)</option>
              <option value="DaVinci Resolve">DaVinci Resolve Fusion</option>
              <option value="Cinema 4D">Cinema 4D + RedShift</option>
              <option value="Houdini">Houdini (FX Simulation)</option>
              <option value="Unreal Engine">Unreal Engine 5 (Real-time)</option>
              <option value="All Software">All Software Guide</option>
            </select>
          </div>
          <div class="setting-group" style="flex:1">
            <label class="setting-label">✨ Effect Type</label>
            <select id="vfxEffect" class="setting-input">
              <option>Particle System (fire, smoke, sparks)</option>
              <option>Volumetric Lighting (god rays, fog)</option>
              <option>Explosion + Shockwave</option>
              <option>Magic + Energy Powers</option>
              <option>Hologram + Cyber Effects</option>
              <option>Weather (rain, snow, lightning)</option>
              <option>Space + Galaxy Environment</option>
              <option>Slow Motion + Bullet Time</option>
              <option>Glitch + Digital Distortion</option>
              <option>Color Grading + LUT</option>
              <option>Face Replacement + Deepfake Ethics</option>
              <option>3D Text + Motion Graphics</option>
              <option>Green Screen + Chroma Key</option>
              <option>Camera Shake + Stabilization</option>
              <option>Ghost + Transparency Effect</option>
            </select>
          </div>
        </div>
        
        <div class="setting-group">
          <label class="setting-label">⚡ VFX Quick Presets</label>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${[
              ['💥','Explosion'],['✨','Magic Spell'],['🌧️','Rain'],['🚀','Space'],
              ['👻','Ghost'],['🤖','Hologram'],['⚡','Lightning'],['🔥','Fire']
            ].map(([e,l]) => `<button class="news-pill vfx-preset" data-effect="${l}">${e} ${l}</button>`).join('')}
          </div>
        </div>

        <button class="save-btn" id="generateVFXBtn">✨ VFX Tutorial + Code Generate Karo</button>
        
        <div id="vfxResult" style="display:none;margin-top:12px">
          <div class="vtab-content active" id="vfx-tabs-row" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            <button class="msg-action-btn vfx-output-tab active" data-vout="tutorial">📖 Tutorial</button>
            <button class="msg-action-btn vfx-output-tab" data-vout="ae">After Effects</button>
            <button class="msg-action-btn vfx-output-tab" data-vout="blender">Blender</button>
            <button class="msg-action-btn vfx-output-tab" data-vout="nuke">Nuke</button>
            <button class="msg-action-btn vfx-output-tab" data-vout="davinci">DaVinci</button>
            <button class="msg-action-btn vfx-output-tab" data-vout="prompt">🎬 Video Prompt</button>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-bottom:6px">
            <button class="msg-action-btn" id="copyVFXBtn">📋 Copy</button>
          </div>
          <div id="vfxOutput" style="background:rgba(0,0,0,.5);border:1px solid var(--border);border-radius:12px;padding:14px;max-height:320px;overflow-y:auto;font-size:.82rem;line-height:1.65;white-space:pre-wrap;font-family:'Courier New',monospace"></div>
        </div>
      </div>

      <!-- PLATFORMS TAB -->
      <div class="vtab-content" id="vtab-platforms">
        <div id="platformsList" style="display:flex;flex-direction:column;gap:8px">
          <div style="text-align:center;color:var(--muted);padding:20px">Loading platforms...</div>
        </div>
        <div style="margin-top:16px;padding:12px;background:rgba(255,215,0,.07);border:1px solid rgba(255,215,0,.2);border-radius:12px">
          <div style="font-weight:800;color:var(--gold);margin-bottom:8px">💡 Sabse Pehle Kya Karo?</div>
          <ol style="font-size:.82rem;color:var(--muted);line-height:2;padding-left:18px">
            <li><strong style="color:var(--text)">Runway ML</strong> — Sign up free, 125 credits, best quality</li>
            <li><strong style="color:var(--text)">Pika Labs</strong> — 150 free credits/month, easy to use</li>
            <li><strong style="color:var(--text)">D-ID</strong> — 100 free credits, talking avatar video</li>
            <li>Keys backend/.env mein daalo, ah.th automatically use karegi!</li>
          </ol>
        </div>
      </div>
    </div>
  </div>
</div>`;
  }

  // ============================================================
  // VIDEO EVENTS
  // ============================================================

  function attachVideoEvents() {
    const gid = id => document.getElementById(id);

    // Close
    gid('closeVideoModal').addEventListener('click', () => gid('videoStudioModal').classList.remove('active'));
    gid('videoStudioModal').addEventListener('click', e => { if (e.target === gid('videoStudioModal')) gid('videoStudioModal').classList.remove('active'); });

    // Video tabs
    document.querySelectorAll('[data-vtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-vtab]').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.vtab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        const tc = gid('vtab-' + btn.dataset.vtab); if (tc) tc.classList.add('active');
        if (btn.dataset.vtab === 'platforms') loadPlatforms();
      });
    });

    // Style presets
    document.querySelectorAll('.video-style-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const vp = gid('videoPrompt');
        vp.value = vp.value ? vp.value + ', ' + btn.dataset.style : btn.dataset.style;
      });
    });

    // VFX presets
    document.querySelectorAll('.vfx-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        gid('vfxEffect').value = btn.dataset.effect;
      });
    });

    // Enhance prompt
    gid('enhancePromptBtn').addEventListener('click', async () => {
      const p = gid('videoPrompt').value.trim(); if (!p) return showToast('Prompt likhna zaroori hai!');
      gid('enhancePromptBtn').textContent = '⏳ Enhancing...'; gid('enhancePromptBtn').disabled = true;
      try {
        const resp = await fetch(`${API}/api/video/vfx/prompt-enhance`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: p }),
        });
        const d = await resp.json();
        gid('videoPrompt').value = d.enhanced;
        gid('videoResult').style.display = 'block';
        gid('resultVideo').style.display = 'none';
        gid('videoDemoMsg').innerHTML = `
          <div style="color:var(--teal);font-weight:700;margin-bottom:8px">✨ Prompt Enhanced!</div>
          <div style="font-size:.8rem;color:var(--muted)">Detected VFX: ${(d.effects || []).join(', ')}</div>`;
        gid('enhancedPromptBox').style.display = 'block';
        gid('enhancedPromptBox').textContent = d.enhanced;
        showToast('✨ Prompt enhanced!', 'success');
      } catch (e) { showToast('❌ ' + e.message, 'error'); }
      gid('enhancePromptBtn').textContent = '✨ AI se Prompt Enhance Karo (Free)'; gid('enhancePromptBtn').disabled = false;
    });

    // Generate Video
    gid('generateVideoBtn').addEventListener('click', async () => {
      const p = gid('videoPrompt').value.trim();
      const platform = gid('videoPlatform').value;
      const duration = parseInt(gid('videoDuration').value);
      const ratio = gid('videoRatio').value;
      if (!p) return showToast('Prompt zaroori hai!');

      gid('generateVideoBtn').textContent = '⏳ Generating... (1-3 min)'; gid('generateVideoBtn').disabled = true;
      gid('videoResult').style.display = 'block';
      gid('resultVideo').style.display = 'none';
      gid('videoDemoMsg').innerHTML = `<div class="typing-bubbles" style="margin:0 auto;justify-content:center"><span></span><span></span><span></span></div><div style="margin-top:8px;color:var(--muted)">🎬 Generating with ${platform}...</div>`;

      try {
        const resp = await fetch(`${API}/api/video/${platform}/generate`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: p, duration, ratio }),
        });
        const d = await resp.json();

        if (d.demo) {
          // No API key - show VFX scripts instead
          gid('videoDemoMsg').innerHTML = `
            <div style="padding:16px;text-align:left">
              <div style="font-weight:800;color:var(--gold);margin-bottom:10px">🔑 API Key Needed!</div>
              <div style="color:var(--muted);font-size:.83rem;line-height:1.6">${d.instructions}</div>
              <div style="margin-top:12px;font-weight:700;color:var(--teal)">✨ Meanwhile — Free VFX Scripts Generated!</div>
              <div style="margin-top:8px;font-size:.8rem;color:var(--muted)">
                Ye scripts copy karo aur After Effects / Blender mein use karo:
              </div>
              <pre style="margin-top:8px;background:rgba(0,0,0,.5);border-radius:8px;padding:10px;font-size:.73rem;overflow-x:auto;max-height:150px">${(d.aeScript || '').substring(0, 500)}</pre>
            </div>`;
        } else if (d.videoUrl) {
          gid('resultVideo').src = d.videoUrl;
          gid('resultVideo').style.display = 'block';
          gid('videoDemoMsg').innerHTML = '';
          showToast('✅ Video ready!', 'success');
        }
      } catch (e) {
        gid('videoDemoMsg').innerHTML = `<div style="color:#ff6060">❌ ${e.message}</div>`;
        showToast('❌ ' + e.message, 'error');
      }
      gid('generateVideoBtn').textContent = '🎬 Generate Video'; gid('generateVideoBtn').disabled = false;
    });

    // Generate Script
    gid('generateScriptBtn').addEventListener('click', async () => {
      const concept = gid('scriptConcept').value.trim(); if (!concept) return showToast('Concept likhna zaroori hai!');
      gid('generateScriptBtn').textContent = '⏳ Writing script...'; gid('generateScriptBtn').disabled = true;
      try {
        const resp = await fetch(`${API}/api/video/script`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            concept,
            genre: gid('scriptGenre').value,
            duration: gid('scriptDuration').value,
            style: gid('scriptStyle').value,
          }),
        });
        const d = await resp.json();
        gid('scriptContent').textContent = d.script;
        gid('scriptResult').style.display = 'block';
        gid('copyScriptBtn').onclick = () => {
          navigator.clipboard.writeText(d.script).then(() => showToast('📋 Script copied!'));
        };
        showToast('✅ Script ready!', 'success');
      } catch (e) { showToast('❌ ' + e.message, 'error'); }
      gid('generateScriptBtn').textContent = '📝 AI Script Generate Karo (GPT-4o)'; gid('generateScriptBtn').disabled = false;
    });

    // Generate Storyboard
    gid('generateStoryboardBtn').addEventListener('click', async () => {
      const shotsText = gid('storyboardShots').value.trim(); if (!shotsText) return showToast('Shots likhne zaroori hain!');
      const shots = shotsText.split('\n').filter(s => s.trim());
      gid('generateStoryboardBtn').textContent = `⏳ Drawing ${Math.min(shots.length, 4)} frames...`; gid('generateStoryboardBtn').disabled = true;
      try {
        const resp = await fetch(`${API}/api/video/storyboard`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shots, style: gid('storyboardStyle').value }),
        });
        const d = await resp.json();
        const grid = gid('storyboardGrid');
        grid.innerHTML = '';
        d.storyboard.forEach((frame, i) => {
          const div = document.createElement('div');
          div.style.cssText = 'background:rgba(0,0,0,.4);border-radius:10px;overflow:hidden;border:1px solid var(--border)';
          div.innerHTML = `
            <img src="${frame.imageUrl}" style="width:100%;display:block;cursor:pointer" onclick="window.open('${frame.imageUrl}','_blank')" />
            <div style="padding:8px;font-size:.75rem;color:var(--muted)">SHOT ${i+1}: ${frame.shot.substring(0,60)}...</div>`;
          grid.appendChild(div);
        });
        gid('storyboardResult').style.display = 'block';
        showToast(`✅ ${d.storyboard.length} frames ready!`, 'success');
      } catch (e) { showToast('❌ ' + e.message, 'error'); }
      gid('generateStoryboardBtn').textContent = '🖼️ Generate Storyboard with DALL-E 3'; gid('generateStoryboardBtn').disabled = false;
    });

    // Generate VFX
    const vfxData = {};
    gid('generateVFXBtn').addEventListener('click', async () => {
      const scene = gid('vfxScene').value.trim(); if (!scene) return showToast('Scene description zaroori hai!');
      gid('generateVFXBtn').textContent = '⏳ Generating VFX...'; gid('generateVFXBtn').disabled = true;
      try {
        const resp = await fetch(`${API}/api/video/vfx/generate`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scene,
            software: gid('vfxSoftware').value,
            effect: gid('vfxEffect').value,
          }),
        });
        const d = await resp.json();
        vfxData.tutorial = d.tutorial;

        // Also get scripts
        const promptResp = await fetch(`${API}/api/video/vfx/prompt-enhance`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: scene }),
        });
        const pd = await promptResp.json();
        vfxData.ae = pd.afterEffects;
        vfxData.blender = pd.blender;
        vfxData.nuke = pd.nuke;
        vfxData.davinci = pd.davinci;
        vfxData.prompt = `RUNWAY ML PROMPT:\n${pd.enhanced}\n\nDETECTED VFX: ${(pd.effects||[]).join(', ')}`;

        gid('vfxOutput').textContent = vfxData.tutorial;
        gid('vfxResult').style.display = 'block';
        showToast('✅ VFX scripts ready!', 'success');
      } catch (e) { showToast('❌ ' + e.message, 'error'); }
      gid('generateVFXBtn').textContent = '✨ VFX Tutorial + Code Generate Karo'; gid('generateVFXBtn').disabled = false;
    });

    // VFX output tabs
    document.addEventListener('click', e => {
      if (!e.target.classList.contains('vfx-output-tab')) return;
      document.querySelectorAll('.vfx-output-tab').forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      const out = e.target.dataset.vout;
      const content = vfxData[out] || 'Click "Generate VFX" first!';
      document.getElementById('vfxOutput').textContent = content;
    });

    gid('copyVFXBtn').addEventListener('click', () => {
      const t = gid('vfxOutput').textContent;
      navigator.clipboard.writeText(t).then(() => showToast('📋 Copied!'));
    });

    // Load platforms
    loadPlatforms();
  }

  async function loadPlatforms() {
    const pl = document.getElementById('platformsList');
    if (!pl) return;
    try {
      const resp = await fetch(`${API}/api/video/platforms`);
      const d = await resp.json();
      pl.innerHTML = d.platforms.map(p => `
        <div style="background:rgba(255,110,180,.05);border:1px solid var(--border);border-radius:12px;padding:12px;display:flex;align-items:center;gap:12px">
          <div style="flex:1">
            <div style="font-weight:800;color:var(--text)">${p.name}</div>
            <div style="font-size:.78rem;color:var(--muted);margin-top:2px">${p.best}</div>
            <div style="font-size:.72rem;color:var(--teal);margin-top:2px">✅ Free: ${p.free}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px">
            <a href="${p.url}" target="_blank" class="msg-action-btn" style="text-decoration:none;text-align:center">🌐 Open</a>
            <div style="font-size:.68rem;color:var(--muted);text-align:center">${p.key}</div>
          </div>
        </div>
      `).join('');
    } catch {
      if (pl) pl.innerHTML = '<div style="color:var(--muted);text-align:center">Server se connect karo pehle</div>';
    }
  }

  function showToast(msg, type = '') {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.className = `toast ${type} show`;
    setTimeout(() => t.classList.remove('show'), 3500);
  }

  function openVideoStudio() {
    const m = document.getElementById('videoStudioModal');
    if (m) m.classList.add('active');
  }

  // ============================================================
  // VIDEO CHAT COMMANDS in main chat
  // ============================================================
  
  function interceptVideoCommands(text) {
    // !vfx command
    if (text.startsWith('!vfx')) {
      const scene = text.replace('!vfx', '').trim();
      return { type: 'vfx', scene };
    }
    // !script command
    if (text.startsWith('!script') || text.startsWith('!screenplay')) {
      const concept = text.replace(/^!(script|screenplay)\s+/, '');
      return { type: 'script', concept };
    }
    // !storyboard command
    if (text.startsWith('!storyboard')) {
      return { type: 'storyboard' };
    }
    // !video command
    if (text.startsWith('!video')) {
      openVideoStudio();
      return { type: 'video_studio' };
    }
    return null;
  }

  // Inject CSS for video studio
  const style = document.createElement('style');
  style.textContent = `
    .vtab-content { display: none; }
    .vtab-content.active { display: block; }
    #videoStudioModal .typing-bubbles { justify-content: center; }
    .vfx-output-tab.active { background: rgba(255,110,180,.25) !important; color: var(--text) !important; border-color: var(--p) !important; }
  `;
  document.head.appendChild(style);

  // Initialize when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectVideoStudio);
  } else {
    injectVideoStudio();
  }

  // Expose globally
  window.openVideoStudio = openVideoStudio;
  window.interceptVideoCommands = interceptVideoCommands;

  console.log('🎬 ah.th Video Studio loaded!');
})();
