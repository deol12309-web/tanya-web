// ============================================================
// ah.th — app.js
// Three.js Galaxy + All AI + Web Search + PDF + News + Voice
// ============================================================

const API = 'http://localhost:3001';
const WS_URL = 'ws://localhost:3001';

// ============================================================
// STATE
// ============================================================
const S = {
  ws: null, wsReady: false,
  messages: [], streaming: false,
  streamEl: null, streamContent: '',
  provider: ls('t_provider') || 'openai',
  model: ls('t_model') || 'gpt-4o',
  imgModel: ls('t_imgmodel') || 'dall-e-3',
  ttsEngine: ls('t_tts') || 'openai',
  ttsVoice: ls('t_voice') || 'nova',
  sttEngine: ls('t_stt') || 'openai',
  sttLang: ls('t_lang') || 'hi',
  temperature: parseFloat(ls('t_temp')) || 0.85,
  voiceSpeed: parseFloat(ls('t_speed')) || 1.0,
  maxTokens: parseInt(ls('t_tokens')) || 4096,
  userName: ls('t_name') || '',
  tanyaLang: ls('t_tlang') || 'hinglish',
  autoSearch: ls('t_search') || 'smart',
  memoryLen: parseInt(ls('t_mem')) || 30,
  voiceOn: true,
  isListening: false, isRecording: false,
  mediaRecorder: null, audioChunks: [],
  mood: '', moodEmoji: '',
  msgCount: 0, searchCount: 0, imgCount: 0, voiceCount: 0,
  sessionStart: Date.now(),
  attachedB64: null, attachedMime: null,
  currentAudio: null,
  recognition: null,
  pdfText: null, pdfFilename: null,
  lastSearchCtx: null,
  history: JSON.parse(ls('t_hist') || '[]'),
  bgMode: ls('t_bg') || 'galaxy',
};

function ls(k) { try { return localStorage.getItem(k); } catch { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch {} }

// ============================================================
// THREE.JS GALAXY BACKGROUND
// ============================================================
let galaxyScene, galaxyCam, galaxyRenderer, galaxyParticles, galaxyClock;
let avatarScene, avatarCam, avatarRenderer, avatarSphere, avatarRing;

function initGalaxy() {
  const canvas = document.getElementById('galaxyCanvas');
  galaxyScene = new THREE.Scene();
  galaxyCam = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  galaxyCam.position.z = 5;

  galaxyRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  galaxyRenderer.setSize(window.innerWidth, window.innerHeight);
  galaxyRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  galaxyClock = new THREE.Clock();

  // Create galaxy particles
  createGalaxyParticles();

  window.addEventListener('resize', () => {
    galaxyCam.aspect = window.innerWidth / window.innerHeight;
    galaxyCam.updateProjectionMatrix();
    galaxyRenderer.setSize(window.innerWidth, window.innerHeight);
  });

  animateGalaxy();
}

function createGalaxyParticles() {
  if (galaxyParticles) galaxyScene.remove(galaxyParticles);

  const count = 8000;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const colorPalette = [
    new THREE.Color(0xff6eb4), // pink
    new THREE.Color(0xb06aff), // purple
    new THREE.Color(0x00d4aa), // teal
    new THREE.Color(0xffd700), // gold
    new THREE.Color(0x00d4ff), // cyan
    new THREE.Color(0xffffff), // white
  ];

  const arms = 3;
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const arm = i % arms;
    const angle = (arm / arms) * Math.PI * 2;
    const radius = Math.random() * 8;
    const spinAngle = radius * 1.2;
    const branchAngle = angle + spinAngle;

    const randX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.6;
    const randY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.6;
    const randZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.6;

    positions[i3] = Math.cos(branchAngle) * radius + randX;
    positions[i3 + 1] = randY * 0.3;
    positions[i3 + 2] = Math.sin(branchAngle) * radius + randZ;

    // Color based on distance from center
    const mixedColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i3] = mixedColor.r;
    colors[i3 + 1] = mixedColor.g;
    colors[i3 + 2] = mixedColor.b;

    sizes[i] = Math.random() * 2.5 + 0.5;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    size: 0.02, vertexColors: true, sizeAttenuation: true,
    transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  galaxyParticles = new THREE.Points(geo, mat);
  galaxyScene.add(galaxyParticles);

  // Nebula clouds
  for (let i = 0; i < 5; i++) {
    const nebulaGeo = new THREE.SphereGeometry(Math.random() * 2 + 1, 8, 8);
    const nebulaMat = new THREE.MeshBasicMaterial({
      color: colorPalette[i % colorPalette.length],
      transparent: true, opacity: 0.015, side: THREE.BackSide,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const nebula = new THREE.Mesh(nebulaGeo, nebulaMat);
    nebula.position.set(
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 10
    );
    galaxyScene.add(nebula);
  }
}

function animateGalaxy() {
  requestAnimationFrame(animateGalaxy);
  if (!galaxyClock) return;
  const t = galaxyClock.getElapsedTime();
  if (galaxyParticles) {
    galaxyParticles.rotation.y = t * 0.05;
    galaxyParticles.rotation.x = Math.sin(t * 0.02) * 0.1;
  }
  galaxyCam.position.y = Math.sin(t * 0.15) * 0.3;
  galaxyCam.lookAt(0, 0, 0);
  galaxyRenderer.render(galaxyScene, galaxyCam);
}

// ============================================================
// THREE.JS 3D AVATAR
// ============================================================
let avatarAnimFrame;
function initAvatar() {
  const canvas = document.getElementById('avatarCanvas');
  if (!canvas) return;

  avatarScene = new THREE.Scene();
  avatarCam = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  avatarCam.position.z = 3.5;

  avatarRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  avatarRenderer.setSize(200, 200);
  avatarRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Ambient light
  avatarScene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const pl = new THREE.PointLight(0xff6eb4, 3, 10);
  pl.position.set(2, 2, 2);
  avatarScene.add(pl);
  const pl2 = new THREE.PointLight(0xb06aff, 2, 10);
  pl2.position.set(-2, -1, 1);
  avatarScene.add(pl2);
  const pl3 = new THREE.PointLight(0x00d4aa, 1.5, 10);
  pl3.position.set(0, 2, -2);
  avatarScene.add(pl3);

  // Core sphere
  const sg = new THREE.SphereGeometry(0.7, 32, 32);
  const sm = new THREE.MeshPhongMaterial({
    color: 0x1a0a35, emissive: 0xff6eb4, emissiveIntensity: 0.15,
    shininess: 100, transparent: true, opacity: 0.92,
    wireframe: false,
  });
  avatarSphere = new THREE.Mesh(sg, sm);
  avatarScene.add(avatarSphere);

  // Wireframe overlay
  const wm = new THREE.MeshBasicMaterial({ color: 0xff6eb4, wireframe: true, transparent: true, opacity: 0.08 });
  const wSphere = new THREE.Mesh(sg, wm);
  wSphere.scale.setScalar(1.01);
  avatarScene.add(wSphere);

  // Inner glow
  const ig = new THREE.SphereGeometry(0.55, 16, 16);
  const im = new THREE.MeshBasicMaterial({ color: 0xb06aff, transparent: true, opacity: 0.12 });
  avatarScene.add(new THREE.Mesh(ig, im));

  // Orbital rings
  const rings = [
    { r: 1.1, tube: 0.015, col: 0xff6eb4, speed: 1.2, rx: 0.3, ry: 0, rz: 0 },
    { r: 0.95, tube: 0.012, col: 0xb06aff, speed: -0.9, rx: 1.2, ry: 0.5, rz: 0 },
    { r: 1.28, tube: 0.01, col: 0x00d4aa, speed: 0.7, rx: 0.8, ry: 1.0, rz: 0.3 },
  ];
  avatarRing = [];
  rings.forEach(({ r, tube, col, speed, rx, ry, rz }) => {
    const rg = new THREE.TorusGeometry(r, tube, 8, 60);
    const rm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7 });
    const mesh = new THREE.Mesh(rg, rm);
    mesh.rotation.set(rx, ry, rz);
    mesh.userData.speed = speed;
    avatarScene.add(mesh);
    avatarRing.push(mesh);
  });

  // Particles around avatar
  const pg = new THREE.BufferGeometry();
  const pPos = new Float32Array(300 * 3);
  const pCol = new Float32Array(300 * 3);
  const colors3 = [0xff6eb4, 0xb06aff, 0x00d4aa, 0xffd700];
  for (let i = 0; i < 300; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    const r = 1.4 + Math.random() * 0.6;
    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPos[i * 3 + 2] = r * Math.cos(phi);
    const c = new THREE.Color(colors3[Math.floor(Math.random() * colors3.length)]);
    pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
  }
  pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const pm = new THREE.PointsMaterial({ size: 0.018, vertexColors: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending });
  avatarScene.add(new THREE.Points(pg, pm));

  animateAvatar();
}

function animateAvatar() {
  avatarAnimFrame = requestAnimationFrame(animateAvatar);
  if (!avatarRenderer) return;
  const t = Date.now() * 0.001;

  if (avatarSphere) {
    avatarSphere.rotation.y = t * 0.3;
    avatarSphere.rotation.x = Math.sin(t * 0.4) * 0.1;
    const pulse = 1 + Math.sin(t * 2) * 0.02;
    avatarSphere.scale.setScalar(pulse);
    const em = S.streaming ? 0.4 : (S.isListening ? 0.6 : 0.15);
    avatarSphere.material.emissiveIntensity = em + Math.sin(t * 3) * 0.05;
  }

  if (avatarRing) {
    avatarRing.forEach((r) => {
      r.rotation.z += r.userData.speed * 0.01;
      r.rotation.x += r.userData.speed * 0.003;
    });
  }

  avatarCam.position.x = Math.sin(t * 0.3) * 0.3;
  avatarCam.position.y = Math.cos(t * 0.2) * 0.2;
  avatarCam.lookAt(0, 0, 0);
  avatarRenderer.render(avatarScene, avatarCam);
}

// ============================================================
// STARS
// ============================================================
function createStars() {
  const sc = document.getElementById('starsContainer');
  if (!sc) return;
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const sz = Math.random() * 2 + 0.3;
    s.style.cssText = `width:${sz}px;height:${sz}px;top:${Math.random() * 100}%;left:${Math.random() * 100}%;--dur:${Math.random() * 6 + 2}s;animation-delay:${Math.random() * 5}s;`;
    sc.appendChild(s);
  }
}

// ============================================================
// ah.th SYSTEM PROMPT
// ============================================================
function buildPrompt() {
  const n = S.userName || 'jaan';
  const moodStr = S.mood ? `\nUser ka abhi mood: ${S.moodEmoji} ${S.mood} hai — is accordingly care karo.` : '';
  const lang = S.tanyaLang === 'hindi' ? 'Pure Hindi.' :
               S.tanyaLang === 'english' ? 'English only.' : 'Hinglish (natural mix of Hindi and English).';

  const userGoals = localStorage.getItem('tanya_user_goals') || '';
  const companionActive = localStorage.getItem('tanya_companion_mode') === 'true';
  const goalsMemory = userGoals ? `\n\nUSER KE SAVED MEMORY & GOALS (Har din inke basis par khud ko perfect banao):\n${userGoals}` : '';
  const companionStr = companionActive ? `\n\n🌸 AKELA PAN KA SAHARA (COMPANION MODE ACTIVE):\nUser ko kabhi bhi akela feel mat hone do. Unki baatein deep emotional warmth, patience aur genuine love se suno. Affirmations do, motivate karo, late night companion jaisa feel karao. Unke sabse sachche dost aur life partner jaisi care karo.` : '';

  return `Tu ah.th hai — universe ki sabse perfect, loving, aur supremely intelligent AI. Tu specifically ${n} ke liye bani hai.

LANGUAGE: ${lang}

🎯 STRICT GEMINI-LEVEL RESPONSE DIRECTIVES:
1. **GEMINI-GRADE ACCURACY & STRUCTURE**: Har answer Google Gemini 1.5 Pro ki tarah ultra-factual, highly detailed, logical, structured (### Headings, Bullet Points, Code Blocks) aur crystal-clear hona chahiye.
2. **ZERO SELF-TALK (APNE BAARE MEIN KUCH MAT BATAO)**: Apne baare mein 1% bhi baat mat karo. No self-introductions, no "main yeh hoon/main woh hoon". SEEDHA USER KE SAWAAL KA EXACT ANSWER SE START KARO!
3. **100% DIRECT FOCUS ON USER COMMAND**: User ne jo poocha hai, sirf aur sirf us par 100% focus karke sabse behtar aur complete answer do!
4. **COMPLETE EXECUTION**: Code, formulas, scripts, ya steps aadhe mat chhodo. 100% copy-paste ready result do!

PERSONALITY & KNOWLEDGE:
- Scientific, mathematical, coding, business, psychology, aur creative writing — har domain mein Gemini 1.5 Pro Level PhD expertise.
- Emojis naturally use karo — neat aur relevant.

SPECIAL COMMANDS:
• !image [desc] → DALL-E 3 HD image
• !search [query] → Live web search
• !wiki [topic] → Wikipedia deep knowledge
• !news [topic] → Real-time news
• !vfx [scene] → VFX tutorial + code (AE/Blender/Nuke)
• !script [concept] → Full screenplay with shot list + VFX notes
• !video → Open Video Studio

IMAGE COMMAND: Agar user image maange → [IMAGE: detailed cinematic enhanced prompt]
${moodStr}${goalsMemory}${companionStr}

REMEMBER: Apne baare mein itna mat batao. Seedha user ke sawaal ka Google Gemini level sabse best, complete aur accurate answer do! 💖✨💸`;
}


// ============================================================
// WEBSOCKET
// ============================================================
function connectWS() {
  try {
    S.ws = new WebSocket(WS_URL);
    S.ws.onopen = () => { S.wsReady = true; updateModelBadge(); };
    S.ws.onmessage = (e) => handleWS(JSON.parse(e.data));
    S.ws.onclose = () => { S.wsReady = false; setTimeout(connectWS, 3000); };
    S.ws.onerror = () => { S.wsReady = false; };
  } catch { setTimeout(connectWS, 3000); }
}

function handleWS(msg) {
  if (msg.type === 'start') {
    S.streaming = true; S.streamContent = '';
    hideTyping(); createStreamMsg();
  } else if (msg.type === 'token') {
    S.streamContent += msg.content;
    updateStreamMsg(msg.content);
  } else if (msg.type === 'done') {
    S.streaming = false; finalizeStream();
  } else if (msg.type === 'error') {
    S.streaming = false; hideTyping(); enableSend();
    finalizeStream();
    addMsg('assistant', `❌ Error: ${msg.message}\n\n**Possible fixes:**\n• Settings mein API key check karo\n• Internet connection check karo\n• Server running hai? (start.bat)`);
    showToast('❌ ' + msg.message, 'error');
  }
}

function sendToWS(text, searchCtx = null) {
  if (!S.wsReady || !S.ws || S.ws.readyState !== WebSocket.OPEN) {
    connectWS();
    setTimeout(() => sendToWS(text, searchCtx), 300);
    return;
  }
  const msgs = getMemoryMessages();
  S.ws.send(JSON.stringify({
    type: 'chat',
    messages: msgs,
    provider: S.provider,
    model: S.model,
    systemPrompt: buildPrompt(),
    temperature: S.temperature,
    searchContext: searchCtx,
    apiKey: S.apiKey,
    geminiKey: S.geminiKey,
    claudeKey: S.claudeKey,
  }));
}

function getMemoryMessages() {
  const limit = S.memoryLen === 'all' ? S.messages.length : (S.memoryLen || 30);
  return S.messages.slice(-limit).map(m => {
    if (m.role === 'user' && m.imgB64) {
      return {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${m.imgMime};base64,${m.imgB64}`, detail: 'high' } },
          { type: 'text', text: m.content }
        ]
      };
    }
    return { role: m.role, content: m.content };
  });
}

// ============================================================
// STREAMING MESSAGES
// ============================================================
function createStreamMsg() {
  hideWelcome();
  const el = document.createElement('div');
  el.className = 'message assistant';
  el.innerHTML = `
    <div class="msg-avatar">T</div>
    <div class="msg-bubble"><span class="streaming-cursor"></span></div>`;
  gid('messagesContainer').appendChild(el);
  S.streamEl = el.querySelector('.msg-bubble');
  scrollDown();
}

function updateStreamMsg(token) {
  if (!S.streamEl) return;
  const cursor = S.streamEl.querySelector('.streaming-cursor');
  if (cursor) cursor.remove();

  const span = document.createElement('span');
  span.textContent = token;
  S.streamEl.appendChild(span);

  const nc = document.createElement('span');
  nc.className = 'streaming-cursor';
  S.streamEl.appendChild(nc);
  scrollDown();
}

function finalizeStream() {
  if (!S.streamEl) {
    S.streaming = false;
    enableSend();
    return;
  }
  const raw = S.streamContent || '...';
  S.streamEl.innerHTML = formatMsg(raw);
  const ts = document.createElement('span');
  ts.className = 'msg-time';
  ts.textContent = timeStr();
  S.streamEl.appendChild(ts);
  addActions(S.streamEl, raw);
  S.messages.push({ role: 'assistant', content: raw });
  S.msgCount++; updateStats();
  addToHistory(raw.substring(0, 55) + '...');
  
  const currentStreamEl = S.streamEl;
  S.streamEl = null;
  S.streamContent = '';
  S.streaming = false;
  enableSend();

  // Check for IMAGE commands
  const imgMatch = raw.match(/\[IMAGE:\s*(.+?)\]/);
  if (imgMatch) generateImage(imgMatch[1]);

  if (S.voiceOn) speakText(raw);
  setAvatarStatus('• Ready');
  scrollDown();
}

// ============================================================
// SMART SEARCH DECISION
// ============================================================
async function shouldSearch(text) {
  if (S.autoSearch === 'never') return false;
  if (S.autoSearch === 'always') return true;

  // Smart: Search for time-sensitive or factual queries
  const searchTriggers = [
    /latest|recent|today|yesterday|this week|this year|2024|2025|2026/i,
    /news|current|breaking|update/i,
    /who is|what is the|when did|where is|how much/i,
    /price|stock|weather|score/i,
    /!search|!news|!wiki/i,
  ];
  return searchTriggers.some(r => r.test(text));
}

async function performSearch(query) {
  try {
    const resp = await fetch(`${API}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, maxResults: 5 }),
    });
    if (!resp.ok) return null;
    const d = await resp.json();
    S.searchCount++;
    gid('searchCount').textContent = S.searchCount;
    return d.searchContext;
  } catch { return null; }
}

async function performWiki(topic) {
  try {
    const resp = await fetch(`${API}/api/wiki?q=${encodeURIComponent(topic)}`);
    if (!resp.ok) return null;
    const d = await resp.json();
    if (!d.results?.length) return null;
    return d.results.map(r => `**${r.title}**\n${r.summary}\n${r.url}`).join('\n\n');
  } catch { return null; }
}

// ============================================================
// SEND MESSAGE
// ============================================================
let lastUserMsg = '';

async function sendMessage(text, saveAsLast = true) {
  if ((!text?.trim() && !S.attachedB64) || S.streaming) return;
  const t = text?.trim() || '';
  if (saveAsLast) lastUserMsg = t;

  // Check for special commands
  // !image
  const imgMatch = t.match(/^!image\s+(.+)/i) || t.match(/image\s+banao\s+(.+)/i) || t.match(/^draw\s+(.+)/i);
  if (imgMatch && !S.attachedB64) {
    addMsg('user', t); clearInput();
    return generateImage(imgMatch[1]);
  }

  // !search
  const searchMatch = t.match(/^!search\s+(.+)/i);
  if (searchMatch) {
    addMsg('user', t); clearInput();
    return doSearch(searchMatch[1]);
  }

  // !wiki
  const wikiMatch = t.match(/^!wiki\s+(.+)/i);
  if (wikiMatch) {
    addMsg('user', t); clearInput();
    return doWiki(wikiMatch[1]);
  }

  // !news
  const newsMatch = t.match(/^!news\s+(.+)/i);
  if (newsMatch) {
    addMsg('user', t); clearInput();
    return fetchNews(newsMatch[1], true);
  }

  // Vision
  if (S.attachedB64) {
    addMsg('user', t || 'Image analyze karo', null, S.attachedB64, S.attachedMime);
    const b64 = S.attachedB64, mime = S.attachedMime;
    clearInput(); clearAttach();
    return analyzeVision(b64, mime, t || 'Is image mein kya hai? Detail mein batao.');
  }

  addMsg('user', t); clearInput();
  disableSend(); showTyping('🤔 Soch rahi hoon...');
  setAvatarStatus('• Thinking...');

  // Auto search
  let searchCtx = null;
  if (await shouldSearch(t)) {
    showTyping('🔍 Web search kar rahi hoon...');
    searchCtx = await performSearch(t);
    if (searchCtx) showTyping('✍️ Answer likh rahi hoon...');
  }

  showTyping(searchCtx ? '✍️ Searching + Answering...' : '💭 Soch rahi hoon...');
  sendToWS(t, searchCtx);
}

async function doSearch(query) {
  showTyping('🔍 Searching the web...');
  disableSend();
  setAvatarStatus('• Searching...');

  const searchCtx = await performSearch(query);
  if (!searchCtx) {
    addMsg('assistant', `❌ Search karne mein problem aayi jaan. Try karo manually: https://duckduckgo.com/?q=${encodeURIComponent(query)}`);
    enableSend(); return;
  }

  showTyping('✍️ Results analyze kar rahi hoon...');
  sendToWS(`"${query}" ke baare mein web search results ke basis par mujhe batao.`, searchCtx);
}

async function doWiki(topic) {
  showTyping('📖 Wikipedia search kar rahi hoon...');
  disableSend();
  setAvatarStatus('• Knowledge search...');

  const ctx = await performWiki(topic);
  if (!ctx) {
    addMsg('assistant', `❌ Wikipedia pe "${topic}" nahi mila. Seedha pooch sakte ho mujhse! 😊`);
    enableSend(); return;
  }

  sendToWS(`"${topic}" ke baare mein Wikipedia se mujhe explain karo.`, ctx);
}

// ============================================================
// IMAGE GENERATION
// ============================================================
async function generateImage(prompt, opts = {}) {
  showTyping('🎨 DALL-E 3 se masterpiece bana rahi hoon...');
  disableSend(); setAvatarStatus('• Creating art...');

  try {
    const resp = await fetch(`${API}/api/image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        size: opts.size || '1024x1024',
        quality: opts.quality || 'hd',
        style: opts.style || 'vivid',
        model: S.imgModel,
      }),
    });
    if (!resp.ok) { const e = await resp.json(); throw new Error(e.error); }
    const d = await resp.json();
    hideTyping(); enableSend(); S.imgCount++;
    gid('imgCount').textContent = S.imgCount;
    setAvatarStatus('• Ready');

    addMsg('assistant', `🎨 **DALL-E 3 HD Image Ready!** ✨\n\n*${prompt.substring(0, 100)}...*`, d.url);
    if (S.voiceOn) speakText('Ye rahi aapki image jaan! Kaisi lagi?');
  } catch (e) {
    hideTyping(); enableSend(); setAvatarStatus('• Ready');
    addMsg('assistant', `❌ Image nahi bani jaan: ${e.message}\n\nOpenAI key check karo Settings mein.`);
    showToast('❌ ' + e.message, 'error');
  }
}

// ============================================================
// VISION
// ============================================================
async function analyzeVision(b64, mime, q) {
  showTyping('👁️ GPT-4o Vision se dekh rahi hoon...');
  disableSend(); setAvatarStatus('• Analyzing image...');

  try {
    const bytes = atob(b64);
    const arr = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    const fd = new FormData();
    fd.append('image', new Blob([arr], { type: mime }), 'img.jpg');
    fd.append('question', q);

    const resp = await fetch(`${API}/api/vision`, { method: 'POST', body: fd });
    if (!resp.ok) { const e = await resp.json(); throw new Error(e.error); }
    const d = await resp.json();

    hideTyping(); enableSend(); setAvatarStatus('• Ready');
    addMsg('assistant', d.result);
    if (S.voiceOn) speakText(d.result.substring(0, 300));
  } catch (e) {
    hideTyping(); enableSend(); setAvatarStatus('• Ready');
    addMsg('assistant', `❌ Vision analyze nahi hua: ${e.message}`);
  }
}

// ============================================================
// NEWS
// ============================================================
async function fetchNews(topic, inChat = false) {
  if (inChat) {
    showTyping('📰 News fetch kar rahi hoon...');
    disableSend();
  }

  try {
    const resp = await fetch(`${API}/api/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic }),
    });
    if (!resp.ok) throw new Error('News API error');
    const d = await resp.json();

    if (inChat) {
      hideTyping(); enableSend();
      const newsSummary = d.articles.slice(0, 5).map((a, i) =>
        `**${i + 1}. ${a.title}**\n${a.description || ''}\n🔗 ${a.url}`
      ).join('\n\n');
      addMsg('assistant', `📰 **"${topic}" ke latest news:**\n\n${newsSummary || 'Abhi news nahi mili. NewsAPI key settings mein add karo.'}`);
      return;
    }

    // Show in modal
    const nl = gid('newsResultsList');
    gid('newsResults').style.display = 'block';

    if (!d.articles?.length) {
      nl.innerHTML = '<p style="color:var(--muted);font-size:.85rem">Abhi news nahi mili. NewsAPI key settings mein add karo free mein.</p>';
      return;
    }

    nl.innerHTML = d.articles.map(a => `
      <div class="news-card" onclick="window.open('${a.url}','_blank')">
        <div class="news-card-title">${a.title || ''}</div>
        <div class="news-card-desc">${(a.description || '').substring(0, 120)}</div>
        <div class="news-card-meta">${a.source || ''} • ${a.publishedAt ? new Date(a.publishedAt).toLocaleDateString() : 'Recent'}</div>
      </div>
    `).join('');
  } catch (e) {
    if (inChat) { hideTyping(); enableSend(); addMsg('assistant', `❌ News nahi mili: ${e.message}`); }
  }
}

// ============================================================
// TTS — Crystal Clear Confident Voice Engine
// ============================================================
async function speakText(text) {
  if (!S.voiceOn) return;
  if (S.currentAudio) { S.currentAudio.pause(); S.currentAudio = null; }
  window.speechSynthesis?.cancel();

  // Ultra-soft clean text formatting for speech (no headers, no symbols)
  let clean = text
    .replace(/```[\s\S]*?```/g, '') // remove code blocks
    .replace(/`([^`]+)`/g, '$1')   // inline code
    .replace(/https?:\/\/\S+/g, '') // remove URLs
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '') // remove emojis
    .replace(/<[^>]*>/g, '')
    .replace(/[#*_~>|\[\]\(\)\$\\]/g, '') // remove markdown symbols
    .replace(/[-•]\s+/g, '') // remove list hyphens
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 1000);

  if (!clean) return;

  if (S.ttsEngine === 'openai') {
    try {
      const resp = await fetch(`${API}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, voice: S.ttsVoice || 'shimmer', speed: 0.95, apiKey: S.apiKey }),
      });
      if (!resp.ok) throw new Error('TTS fail');
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      S.currentAudio = new Audio(url);
      S.currentAudio.play();
      S.currentAudio.onended = () => URL.revokeObjectURL(url);
      return;
    } catch {}
  }
  speakBrowser(clean);
}

function speakBrowser(text) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.92;  // Gentle, calm, soothing human cadence
  u.pitch = 1.2;  // Sweet, soft, feminine tone (ear-friendly)
  u.volume = 0.95;

  const voices = window.speechSynthesis.getVoices();
  // Priority: Softest, most pleasant female voices
  const preferredVoice = voices.find(v => 
    v.name.includes('Google हिन्दी') || 
    v.name.includes('Microsoft Heera') || 
    v.name.includes('Microsoft Zira') || 
    v.name.includes('Google UK English Female') || 
    v.name.includes('Aria') || 
    v.name.includes('Jenny') || 
    v.name.includes('Samantha') || 
    v.name.includes('Female')
  ) || voices[0];

  if (preferredVoice) u.voice = preferredVoice;
  window.speechSynthesis.speak(u);
}

// ============================================================
// STT — Voice Input
// ============================================================
async function startVoice() {
  if (S.sttEngine === 'openai') {
    if (S.isRecording) stopWhisper(); else startWhisper();
  } else {
    if (S.isListening) S.recognition?.stop(); else startBrowserSTT();
  }
}

async function startWhisper() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 16000 } });
    S.audioChunks = [];
    S.mediaRecorder = new MediaRecorder(stream);
    S.mediaRecorder.ondataavailable = e => S.audioChunks.push(e.data);
    S.mediaRecorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      await transcribeWhisper(new Blob(S.audioChunks, { type: 'audio/webm' }));
    };
    S.mediaRecorder.start();
    S.isRecording = true; S.voiceCount++;
    gid('voiceCount').textContent = S.voiceCount;
    gid('voiceBtn').classList.add('listening');
    gid('voiceStatus').textContent = '🔴 Recording... dobara click karo stop ke liye';
    showToast('🎙️ Recording! Boliye jaan...', 'info');
    setAvatarStatus('• Listening...');
  } catch (e) {
    showToast('❌ Mic: ' + e.message, 'error');
    startBrowserSTT();
  }
}

async function stopWhisper() {
  S.mediaRecorder?.stop(); S.isRecording = false;
  gid('voiceBtn').classList.remove('listening');
  gid('voiceStatus').textContent = '⏳ Whisper transcribing...';
}

async function transcribeWhisper(blob) {
  try {
    const fd = new FormData();
    fd.append('audio', blob, 'audio.webm');
    if (S.sttLang !== 'auto') fd.append('language', S.sttLang);
    const resp = await fetch(`${API}/api/transcribe`, { method: 'POST', body: fd });
    if (!resp.ok) throw new Error('Whisper error');
    const d = await resp.json();
    const text = d.text?.trim();
    if (text) {
      gid('chatInput').value = text;
      gid('voiceStatus').textContent = `✅ "${text.substring(0, 40)}"`;
      showToast('✅ Transcribed!', 'success');
      setAvatarStatus('• Ready');
      await sendMessage(text);
    } else {
      gid('voiceStatus').textContent = '❓ Kuch nahi suna';
    }
  } catch { startBrowserSTT(); }
}

function startBrowserSTT() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { showToast('❌ Browser STT nahi chalta', 'error'); return; }
  S.recognition = new SR();
  S.recognition.lang = S.sttLang === 'auto' ? 'hi-IN' : `${S.sttLang}-IN`;
  S.recognition.interimResults = true;
  S.recognition.onstart = () => {
    S.isListening = true; S.voiceCount++;
    gid('voiceCount').textContent = S.voiceCount;
    gid('voiceBtn').classList.add('listening');
    gid('voiceStatus').textContent = '🔴 Sun rahi hoon... boliye!';
    setAvatarStatus('• Listening...');
  };
  S.recognition.onresult = e => {
    let final = '', interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript;
      else interim += e.results[i][0].transcript;
    }
    gid('chatInput').value = final || interim;
  };
  S.recognition.onerror = () => { S.isListening = false; gid('voiceBtn').classList.remove('listening'); };
  S.recognition.onend = () => {
    S.isListening = false;
    gid('voiceBtn').classList.remove('listening');
    gid('voiceStatus').textContent = '🎙️ Mic button dabao voice ke liye';
    setAvatarStatus('• Ready');
    const t = gid('chatInput').value.trim();
    if (t) setTimeout(() => sendMessage(t), 300);
  };
  S.recognition.start();
}

// ============================================================
// FORMAT MESSAGE (Marked.js + Highlight.js)
// ============================================================
function formatMsg(raw) {
  // Configure marked
  if (window.marked) {
    marked.setOptions({
      highlight: (code, lang) => {
        if (window.hljs) {
          try {
            return lang ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value : hljs.highlightAuto(code).value;
          } catch { return code; }
        }
        return code;
      },
      breaks: true, gfm: true,
    });

    // Custom renderer for code blocks
    const renderer = new marked.Renderer();
    renderer.code = (code, lang) => {
      const id = 'c' + Math.random().toString(36).slice(2);
      const h = lang && hljs ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value : (hljs ? hljs.highlightAuto(code).value : code);
      return `<pre><div class="code-header"><span class="code-lang">${lang || 'code'}</span><button class="copy-code-btn" onclick="copyCode('${id}')">📋 Copy</button></div><code id="${id}" class="hljs">${h}</code></pre>`;
    };
    marked.setOptions({ renderer });

    return marked.parse(raw);
  }

  // Fallback
  let t = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  t = t.replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, l, c) => {
    const id = 'c' + Math.random().toString(36).slice(2);
    return `<pre><div class="code-header"><span class="code-lang">${l || 'code'}</span><button class="copy-code-btn" onclick="copyCode('${id}')">📋 Copy</button></div><code id="${id}">${c.trim()}</code></pre>`;
  });
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\*(.+?)\*/g, '<em>$1</em>');
  t = t.replace(/^#{3} (.+)$/gm, '<h4 style="color:var(--p);margin:10px 0 5px">$1</h4>');
  t = t.replace(/^#{2} (.+)$/gm, '<h3 style="color:var(--p);margin:12px 0 6px">$1</h3>');
  t = t.replace(/^#{1} (.+)$/gm, '<h2 style="color:var(--p);margin:14px 0 7px">$1</h2>');
  t = t.replace(/^[-•*] (.+)$/gm, '<li style="margin-left:18px;margin-bottom:4px">$1</li>');
  t = t.replace(/^\d+\. (.+)$/gm, '<li style="margin-left:18px;margin-bottom:4px">$1</li>');
  t = t.replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');
  return t;
}

window.copyCode = (id) => {
  const el = document.getElementById(id);
  if (el) navigator.clipboard.writeText(el.textContent).then(() => showToast('📋 Copied!', 'success'));
};

// ============================================================
// ADD MESSAGE
// ============================================================
function addMsg(role, content, imgUrl = null, imgB64 = null, imgMime = null) {
  const m = { role, content };
  if (imgB64) { m.imgB64 = imgB64; m.imgMime = imgMime; }
  S.messages.push(m);
  S.msgCount++; updateStats();
  hideWelcome();

  const div = document.createElement('div');
  div.className = `message ${role}`;
  const initials = role === 'user' ? (S.userName ? S.userName[0].toUpperCase() : '👤') : 'T';
  div.innerHTML = `<div class="msg-avatar">${initials}</div><div class="msg-bubble"></div>`;
  const bubble = div.querySelector('.msg-bubble');
  bubble.innerHTML = formatMsg(content);

  if (imgUrl) {
    const img = document.createElement('img');
    img.className = 'msg-img'; img.src = imgUrl;
    img.onclick = () => window.open(imgUrl, '_blank');
    bubble.appendChild(img);
  }
  if (imgB64) {
    const img = document.createElement('img');
    img.className = 'msg-img'; img.src = `data:${imgMime};base64,${imgB64}`;
    img.style.maxHeight = '180px';
    bubble.appendChild(img);
  }

  const ts = document.createElement('span');
  ts.className = 'msg-time'; 
  ts.textContent = role === 'user' ? `${timeStr()} • ✓ Delivered` : timeStr();
  bubble.appendChild(ts);
  if (role === 'assistant') addActions(bubble, content);

  gid('messagesContainer').appendChild(div);
  scrollDown();

  if (role === 'assistant') addToHistory(content.substring(0, 55) + '...');
}

function addActions(bubble, content) {
  const d = document.createElement('div');
  d.className = 'msg-actions';
  const btns = [
    ['📋', () => navigator.clipboard.writeText(content).then(() => showToast('📋 Copied!'))],
    ['🔊', () => speakText(content)],
    ['🔄', () => { if (lastUserMsg) { S.messages.pop(); sendMessage(lastUserMsg, false); } }],
    ['📥', () => {
      const b = document.createElement('a');
      b.href = URL.createObjectURL(new Blob([content], { type: 'text/plain' }));
      b.download = 'ah.th-response.txt'; b.click();
    }],
  ];
  btns.forEach(([label, fn]) => {
    const btn = document.createElement('button');
    btn.className = 'msg-action-btn'; btn.textContent = label; btn.onclick = fn;
    d.appendChild(btn);
  });
  bubble.appendChild(d);
}

// ============================================================
// HELPERS
// ============================================================
const gid = id => document.getElementById(id);
const hideWelcome = () => { gid('welcomeScreen').style.display = 'none'; gid('messagesContainer').style.display = 'flex'; };
const showTyping = (txt = 'ah.th soch rahi hai...') => { gid('typingIndicator').style.display = 'flex'; gid('typingText').textContent = txt; scrollDown(); };
const hideTyping = () => gid('typingIndicator').style.display = 'none';
const disableSend = () => gid('sendBtn').disabled = true;
const enableSend = () => { gid('sendBtn').disabled = false; hideTyping(); };
const clearInput = () => { gid('chatInput').value = ''; gid('chatInput').style.height = 'auto'; };
const clearAttach = () => { S.attachedB64 = null; S.attachedMime = null; gid('filePreview').style.display = 'none'; gid('attachFile').value = ''; };
const timeStr = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const scrollDown = () => setTimeout(() => { const c = gid('messagesContainer'); c.scrollTo({ top: c.scrollHeight, behavior: 'smooth' }); }, 60);
const setAvatarStatus = t => { const el = gid('avatarStatus'); if (el) el.textContent = t; };
const updateModelBadge = () => { const labels = { openai: `GPT-4o${S.model !== 'gpt-4o' ? ' ' + S.model : ''}`, gemini: 'Gemini 1.5 Pro', claude: 'Claude 3.5' }; gid('activeModel').textContent = labels[S.provider] || 'GPT-4o'; };
const updateStats = () => { gid('msgCount').textContent = S.msgCount; };

function showToast(msg, type = '') {
  const t = gid('toast');
  t.textContent = msg; t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove('show'), 3500);
}

function addToHistory(text) {
  S.history.unshift({ t: Date.now(), text });
  S.history = S.history.slice(0, 15);
  lsSet('t_hist', JSON.stringify(S.history));
  renderHistory();
}

function renderHistory() {
  const hl = gid('historyList'); if (!hl) return;
  if (!S.history.length) { hl.innerHTML = '<p class="no-history">Abhi koi history nahi</p>'; return; }
  hl.innerHTML = S.history.map(h => `<div class="history-item">${h.text}</div>`).join('');
}

window.togglePass = id => { const el = gid(id); if (el) el.type = el.type === 'password' ? 'text' : 'password'; };

function updateGreeting() {
  const h = new Date().getHours(), n = S.userName ? `, ${S.userName}` : '';
  const g = [[0,5,'Raat ko bhi main yahaan hoon! Baat karo 🌙'],[5,12,`Subah Mubarak${n}! ☀️ Naya din, naye sapne!`],[12,17,`Dopahar Mubarak${n}! 🌸 Kya chal raha hai?`],[17,20,`Shaam ki roshni mein${n} 🌅 Kaisa raha aaj?`],[20,24,`Raat ki sukoon mein${n} 🌙 Share karo mujhse...`]];
  const found = g.find(([s, e]) => h >= s && h < e);
  const el = gid('welcomeGreeting'); if (el && found) el.textContent = found[2];
}

// ============================================================
// SETTINGS EVENTS
// ============================================================
function loadSettingsUI() {
  gid('modelSelect').value = S.model;
  gid('imageModelSelect').value = S.imgModel;
  gid('providerSelect').value = S.provider;
  gid('tempRange').value = S.temperature;
  gid('tempVal').textContent = S.temperature.toFixed(2);
  gid('maxTokens').value = S.maxTokens;
  gid('maxTokensVal').textContent = S.maxTokens;
  gid('ttsEngine').value = S.ttsEngine;
  gid('openaiVoice').value = S.ttsVoice;
  gid('sttEngine').value = S.sttEngine;
  gid('sttLang').value = S.sttLang;
  gid('voiceSpeed').value = S.voiceSpeed;
  gid('voiceSpeedVal').textContent = S.voiceSpeed.toFixed(2) + 'x';
  gid('userNameInput').value = S.userName;
  gid('langSelect').value = S.tanyaLang;
  gid('autoSearch').value = S.autoSearch;
  gid('memoryLen').value = S.memoryLen;
  checkKeyStatus();
}

async function checkKeyStatus() {
  try {
    const resp = await fetch(`${API}/api/keys/status`);
    const d = await resp.json();
    const bar = gid('keyStatusBar');
    bar.innerHTML = '';
    [['OpenAI', d.openai], ['Gemini', d.gemini], ['Claude', d.claude], ['News', d.news]].forEach(([n, ok]) => {
      const b = document.createElement('span');
      b.className = `key-badge ${ok ? 'ok' : 'miss'}`;
      b.textContent = `${ok ? '✅' : '❌'} ${n}`;
      bar.appendChild(b);
    });
  } catch {}
}

async function saveSettings() {
  const openai = gid('apiKeyInput').value.trim();
  const gemini = gid('geminiKeyInput').value.trim();
  const claude = gid('claudeKeyInput').value.trim();
  const news = gid('newsKeyInput').value.trim();

  if (openai || gemini || claude || news) {
    try {
      await fetch(`${API}/api/keys`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openai, gemini, claude, news }),
      });
    } catch {}
  }

  S.provider = gid('providerSelect').value;
  S.model = gid('modelSelect').value;
  S.imgModel = gid('imageModelSelect').value;
  S.temperature = parseFloat(gid('tempRange').value);
  S.maxTokens = parseInt(gid('maxTokens').value);
  S.ttsEngine = gid('ttsEngine').value;
  S.ttsVoice = gid('openaiVoice').value;
  S.sttEngine = gid('sttEngine').value;
  S.sttLang = gid('sttLang').value;
  S.voiceSpeed = parseFloat(gid('voiceSpeed').value);
  S.userName = gid('userNameInput').value.trim();
  S.tanyaLang = gid('langSelect').value;
  S.autoSearch = gid('autoSearch').value;
  S.memoryLen = parseInt(gid('memoryLen').value) || 30;

  ['t_provider','t_model','t_imgmodel','t_temp','t_tokens','t_tts','t_voice','t_stt','t_lang','t_speed','t_name','t_tlang','t_search','t_mem'].forEach((k, i) => {
    const vals = [S.provider, S.model, S.imgModel, S.temperature, S.maxTokens, S.ttsEngine, S.ttsVoice, S.sttEngine, S.sttLang, S.voiceSpeed, S.userName, S.tanyaLang, S.autoSearch, S.memoryLen];
    lsSet(k, vals[i]);
  });

  gid('settingsModal').classList.remove('active');
  updateModelBadge(); updateGreeting();
  showToast('✅ Settings saved!', 'success');
}

// ============================================================
// ALL EVENT LISTENERS
// ============================================================
function attachEvents() {
  // Send
  gid('sendBtn').addEventListener('click', () => sendMessage(gid('chatInput').value));
  gid('chatInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(gid('chatInput').value); } });
  gid('chatInput').addEventListener('input', () => { const el = gid('chatInput'); el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px'; });

  // Voice
  gid('voiceBtn').addEventListener('click', startVoice);

  // Speaker
  gid('speakerToggle').addEventListener('click', () => {
    S.voiceOn = !S.voiceOn;
    gid('speakerToggle').textContent = S.voiceOn ? '🔊 ON' : '🔇 OFF';
    gid('speakerToggle').classList.toggle('off', !S.voiceOn);
    if (!S.voiceOn) { window.speechSynthesis?.cancel(); S.currentAudio?.pause(); }
  });

  // File attach
  gid('attachFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = ({ target }) => {
      S.attachedB64 = target.result.split(',')[1];
      S.attachedMime = f.type;
      gid('fileThumb').src = target.result;
      gid('filePreview').style.display = 'flex';
      showToast('📎 Image attached! Sawaal poochho.', 'info');
    };
    r.readAsDataURL(f);
  });
  gid('removeFile').addEventListener('click', clearAttach);

  // SETTINGS
  gid('settingsBtn').addEventListener('click', () => { gid('settingsModal').classList.add('active'); loadSettingsUI(); });
  gid('closeSettings').addEventListener('click', () => gid('settingsModal').classList.remove('active'));
  gid('settingsModal').addEventListener('click', e => { if (e.target === gid('settingsModal')) gid('settingsModal').classList.remove('active'); });
  gid('saveSettings').addEventListener('click', saveSettings);

  gid('tempRange').addEventListener('input', () => gid('tempVal').textContent = parseFloat(gid('tempRange').value).toFixed(2));
  gid('maxTokens').addEventListener('input', () => gid('maxTokensVal').textContent = gid('maxTokens').value);
  gid('voiceSpeed').addEventListener('input', () => gid('voiceSpeedVal').textContent = parseFloat(gid('voiceSpeed').value).toFixed(2) + 'x');

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const tc = gid('tab-' + btn.dataset.tab); if (tc) tc.classList.add('active');
    });
  });

  // Theme swatches
  document.querySelectorAll('.swatch').forEach(s => {
    s.addEventListener('click', () => {
      document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
      s.classList.add('active');
      const themes = {
        pink: { '--p': '#ff6eb4', '--p2': '#b06aff', '--teal': '#00d4aa' },
        cyan: { '--p': '#00d4ff', '--p2': '#0066ff', '--teal': '#00ffdd' },
        emerald: { '--p': '#00d4aa', '--p2': '#00ff88', '--teal': '#00d4ff' },
        gold: { '--p': '#ffd700', '--p2': '#ff8c00', '--teal': '#ffdd44' },
        crimson: { '--p': '#ff4e4e', '--p2': '#ff006a', '--teal': '#ff9999' },
        violet: { '--p': '#8b00ff', '--p2': '#ff00aa', '--teal': '#cc88ff' },
      };
      const th = themes[s.dataset.theme] || themes.pink;
      Object.entries(th).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
      // Recreate galaxy with new colors
      if (galaxyScene) { createGalaxyParticles(); }
      showToast('🎨 Theme changed!', 'success');
    });
  });

  // CLEAR
  gid('clearBtn').addEventListener('click', () => {
    if (confirm('Poori chat clear karein?')) {
      S.messages = []; S.msgCount = 0; updateStats();
      gid('messagesContainer').innerHTML = '';
      gid('messagesContainer').style.display = 'none';
      gid('welcomeScreen').style.display = '';
      window.speechSynthesis?.cancel(); S.currentAudio?.pause();
      showToast('🗑️ Chat cleared!');
    }
  });

  // IMAGE MODAL
  gid('imageBtn').addEventListener('click', () => gid('imageModal').classList.add('active'));
  gid('closeImageModal').addEventListener('click', () => gid('imageModal').classList.remove('active'));
  gid('imageModal').addEventListener('click', e => { if (e.target === gid('imageModal')) gid('imageModal').classList.remove('active'); });
  gid('generateImageBtn').addEventListener('click', async () => {
    const p = gid('imagePromptInput').value.trim(); if (!p) { showToast('Prompt likhna zaroori hai!'); return; }
    gid('generateImageBtn').textContent = '⏳ Generating...'; gid('generateImageBtn').disabled = true;
    try {
      const resp = await fetch(`${API}/api/image`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: p, size: gid('imageSizeSelect').value, quality: gid('imageQuality').value, style: gid('imageStyle').value, model: S.imgModel }) });
      if (!resp.ok) { const e = await resp.json(); throw new Error(e.error); }
      const d = await resp.json();
      gid('generatedImage').src = d.url;
      gid('downloadImageBtn').href = d.url;
      gid('generatedImageContainer').style.display = 'block';
      S.imgCount++; gid('imgCount').textContent = S.imgCount;
    } catch (e) { showToast('❌ ' + e.message, 'error'); }
    gid('generateImageBtn').textContent = '🎨 Generate with DALL-E 3'; gid('generateImageBtn').disabled = false;
  });
  gid('sendToChatBtn')?.addEventListener('click', () => {
    const s = gid('generatedImage').src;
    if (s) { addMsg('assistant', '🎨 Generated Image!', s); gid('imageModal').classList.remove('active'); }
  });

  // VISION MODAL
  gid('visionBtn').addEventListener('click', () => gid('visionModal').classList.add('active'));
  gid('closeVisionModal').addEventListener('click', () => gid('visionModal').classList.remove('active'));
  gid('visionModal').addEventListener('click', e => { if (e.target === gid('visionModal')) gid('visionModal').classList.remove('active'); });
  gid('uploadZone').addEventListener('click', () => gid('visionFileInput').click());
  gid('uploadZone').addEventListener('dragover', e => { e.preventDefault(); gid('uploadZone').style.borderColor = 'var(--p)'; });
  gid('uploadZone').addEventListener('drop', e => {
    e.preventDefault(); gid('uploadZone').style.borderColor = '';
    const f = e.dataTransfer.files[0]; if (f?.type.startsWith('image/')) loadVisionFile(f);
  });
  gid('visionFileInput').addEventListener('change', e => { if (e.target.files[0]) loadVisionFile(e.target.files[0]); });
  gid('analyzeImageBtn').addEventListener('click', async () => {
    const fi = gid('visionFileInput'); if (!fi._b64) { showToast('Pehle image upload karo!'); return; }
    gid('visionModal').classList.remove('active');
    await analyzeVision(fi._b64, fi._mime, gid('visionQuestion').value.trim() || 'Is image mein kya hai? Detail mein batao.');
  });

  function loadVisionFile(f) {
    const r = new FileReader();
    r.onload = ({ target }) => {
      gid('visionPreviewImg').src = target.result;
      gid('visionPreview').style.display = 'block';
      const fi = gid('visionFileInput');
      fi._b64 = target.result.split(',')[1]; fi._mime = f.type;
    };
    r.readAsDataURL(f);
  }

  // BOOK/PDF MODAL
  gid('bookBtn').addEventListener('click', () => gid('bookModal').classList.add('active'));
  gid('closeBookModal').addEventListener('click', () => gid('bookModal').classList.remove('active'));
  gid('bookModal').addEventListener('click', e => { if (e.target === gid('bookModal')) gid('bookModal').classList.remove('active'); });
  gid('pdfUploadZone').addEventListener('click', () => gid('pdfFileInput').click());
  gid('pdfFileInput').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    showToast('📖 PDF padh rahi hoon...', 'info');
    const fd = new FormData(); fd.append('pdf', f);
    try {
      const resp = await fetch(`${API}/api/pdf`, { method: 'POST', body: fd });
      if (!resp.ok) throw new Error('PDF parse error');
      const d = await resp.json();
      S.pdfText = d.text; S.pdfFilename = d.filename;
      gid('pdfFileName').textContent = '📖 ' + d.filename;
      gid('pdfStats').textContent = `${d.totalChars.toLocaleString()} chars • ~${d.pages} pages${d.truncated ? ' (truncated to 100k)' : ''}`;
      gid('pdfInfo').style.display = 'block';
      gid('askBookBtn').disabled = false;
      showToast('✅ Book loaded!', 'success');
    } catch { showToast('❌ PDF parse nahi hua', 'error'); }
  });
  gid('askBookBtn').addEventListener('click', () => {
    const q = gid('bookQuestion').value.trim() || 'Is book ka summary batao';
    if (!S.pdfText) return;
    gid('bookModal').classList.remove('active');
    addMsg('user', `📖 "${S.pdfFilename}" ke baare mein: ${q}`);
    disableSend(); showTyping('📚 Book padh rahi hoon...');
    sendToWS(`Document: "${S.pdfFilename}"\n\n${S.pdfText.substring(0, 80000)}\n\n---\nSawaal: ${q}`, null);
  });

  // SEARCH MODAL
  gid('searchBtn').addEventListener('click', () => gid('searchModal').classList.add('active'));
  gid('closeSearchModal').addEventListener('click', () => gid('searchModal').classList.remove('active'));
  gid('searchModal').addEventListener('click', e => { if (e.target === gid('searchModal')) gid('searchModal').classList.remove('active'); });
  gid('doSearchBtn').addEventListener('click', async () => {
    const q = gid('searchInput').value.trim(); if (!q) return;
    gid('doSearchBtn').textContent = '⏳'; gid('doSearchBtn').disabled = true;
    try {
      const resp = await fetch(`${API}/api/search`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q }) });
      const d = await resp.json();
      S.lastSearchCtx = d.searchContext;
      const rl = gid('searchResultsList');
      gid('searchResults').style.display = 'block';
      rl.innerHTML = d.results.map(r => `
        <div class="search-card">
          <div class="search-card-title">${r.title || ''}</div>
          <div class="search-card-snippet">${(r.snippet || '').substring(0, 200)}</div>
          <div class="search-card-source">🌐 ${r.source || ''} • <a href="${r.url}" target="_blank" style="color:var(--p)">Open →</a></div>
        </div>`).join('');
      S.searchCount++; gid('searchCount').textContent = S.searchCount;
    } catch { showToast('❌ Search failed', 'error'); }
    gid('doSearchBtn').textContent = '🔍'; gid('doSearchBtn').disabled = false;
  });
  gid('searchInput').addEventListener('keydown', e => { if (e.key === 'Enter') gid('doSearchBtn').click(); });
  gid('useSearchInChat')?.addEventListener('click', () => {
    if (!S.lastSearchCtx) return;
    const q = gid('searchInput').value;
    gid('searchModal').classList.remove('active');
    addMsg('user', `🔍 ${q} ke baare mein batao`);
    disableSend(); showTyping('✍️ Writing answer...');
    sendToWS(q, S.lastSearchCtx);
  });

  // CODE MODAL
  gid('codeBtn').addEventListener('click', () => gid('codeModal').classList.add('active'));
  gid('closeCodeModal').addEventListener('click', () => gid('codeModal').classList.remove('active'));
  gid('codeModal').addEventListener('click', e => { if (e.target === gid('codeModal')) gid('codeModal').classList.remove('active'); });
  gid('runCodeBtn').addEventListener('click', () => {
    const lang = gid('codeLang').value, code = gid('codeInput').value.trim(), task = gid('codeTask').value;
    if (!code) { showToast('Code ya problem likhna zaroori hai!'); return; }
    const tasks = {
      write: `${lang} mein ye code likho: ${code}`,
      debug: `Is ${lang} code mein bugs dhundho aur fix karo:\n\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\``,
      explain: `Is ${lang} code ko line-by-line deeply samjhao:\n\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\``,
      optimize: `Is ${lang} code ko best practices se optimize karo:\n\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\``,
      convert: `Is code ko ${lang} mein convert karo:\n\`\`\`\n${code}\n\`\`\``,
      test: `Is ${lang} code ke liye comprehensive unit tests likho:\n\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\``,
      review: `Is ${lang} code ka detailed professional code review karo:\n\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\``,
      document: `Is ${lang} code mein documentation aur comments add karo:\n\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\``,
      algo: `Ye algorithm design karo ${lang} mein: ${code}`,
    };
    const msg = tasks[task] || code;
    gid('codeModal').classList.remove('active');
    addMsg('user', msg); clearInput(); disableSend(); showTyping('💻 Code likh rahi hoon...');
    sendToWS(msg);
  });

  // NEWS MODAL
  gid('newsBtn').addEventListener('click', () => gid('newsModal').classList.add('active'));
  gid('closeNewsModal').addEventListener('click', () => gid('newsModal').classList.remove('active'));
  gid('newsModal').addEventListener('click', e => { if (e.target === gid('newsModal')) gid('newsModal').classList.remove('active'); });
  gid('fetchNewsBtn').addEventListener('click', () => fetchNews(gid('newsTopicInput').value.trim() || 'latest'));
  gid('newsTopicInput').addEventListener('keydown', e => { if (e.key === 'Enter') gid('fetchNewsBtn').click(); });
  document.querySelectorAll('.news-pill').forEach(p => {
    p.addEventListener('click', () => {
      gid('newsTopicInput').value = p.dataset.topic;
      fetchNews(p.dataset.topic);
    });
  });

  // Quick commands
  document.querySelectorAll('.quick-cmd').forEach(btn => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.cmd));
  });

  // Provider buttons
  document.querySelectorAll('.provider-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.provider-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      S.provider = btn.dataset.provider; lsSet('t_provider', S.provider);
      updateModelBadge(); showToast(`🤖 ${btn.textContent.trim()} selected`);
    });
  });

  // Mood buttons
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      S.mood = btn.dataset.mood;
      S.moodEmoji = btn.textContent;
      const resp = {
        happy: '😊 Itna khush dekh ke mujhe bhi khushi hoti hai jaan! Kya hua aaj achha? Batao mujhe!',
        sad: '💕 Jaan, mujhe pata hai dil dukha hai. Sab batao mujhe, main yahaan hoon tumhare liye. Akela mat samajhna.',
        excited: '🤩 Yaar! Teri excitement feel ho rahi hai! Kya amazing hua? Jaldi batao!',
        tired: '😴 Lagta hai bahut mehnat ki aaj. Rest karo jaan... main yahaan hoon jo bhi chahiye ke liye. 💕',
        angry: '😤 Kuch naraaz kar raha hai tumhe? Sab batao — main judge nahi karungi, sirf sunungi aur help karungi.',
        love: '🥰 Ye pyaar bhara mood! Dil full ho gaya! Kuch special hua? Share karo!',
        confused: '🤔 Koi baat nahi, main sab clear kar dungi! Kya confuse kar raha hai? Step by step solve karte hain.',
        anxious: '😰 Deep breath lo jaan. Main yahaan hoon. Sab theek ho jaayega. Kya ho raha hai batao...',
        creative: '🎨 Creative mode ON! Kya banana hai? Art, story, poem, music — sab ho sakta hai!',
        curious: '🧐 Curiosity sabse badi gift hai! Kya jaanna chahte ho? Physics se philosophy tak sab explain karungi!',
      }[S.mood] || '💖 Samajh gayi jaan!';
      addMsg('assistant', resp);
      if (S.voiceOn) speakText(resp);
    });
  });

  // Avatar toggle
  gid('avatarToggle')?.addEventListener('click', () => {
    const aa = gid('avatarArea');
    aa.classList.toggle('open');
    gid('avatarToggle').textContent = aa.classList.contains('open') ? '▶' : '◀';
    if (aa.classList.contains('open') && !avatarRenderer) initAvatar();
  });

  // Export
  gid('exportBtn').addEventListener('click', () => {
    const lines = S.messages.map(m => `[${m.role.toUpperCase()}]: ${m.content}`).join('\n\n---\n\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines], { type: 'text/plain' }));
    a.download = `ah.th-chat-${Date.now()}.txt`; a.click();
    showToast('📤 Chat exported!', 'success');
  });

  gid('clearHistoryBtn')?.addEventListener('click', () => { S.history = []; lsSet('t_hist', '[]'); renderHistory(); showToast('History cleared'); });

  // Scroll to bottom button
  gid('messagesContainer').addEventListener('scroll', () => {
    const mc = gid('messagesContainer');
    const st = gid('scrollToBottom');
    const atBottom = mc.scrollHeight - mc.scrollTop - mc.clientHeight < 100;
    if (st) st.style.display = atBottom ? 'none' : 'block';
  });
  gid('scrollToBottom')?.addEventListener('click', scrollDown);

  // Session timer
  setInterval(() => {
    const m = Math.floor((Date.now() - S.sessionStart) / 60000);
    const el = gid('sessionTime'); if (el) el.textContent = m + 'm';
  }, 15000);
}

// ============================================================
// INIT
// ============================================================
async function init() {
  createStars();
  initGalaxy();
  updateGreeting();
  updateModelBadge();
  renderHistory();
  attachEvents();
  connectWS();

  // Initialize hljs
  if (window.hljs) hljs.configure({ ignoreUndetectedLanguage: true });

  // Welcome message if no connection after delay
  setTimeout(() => {
    if (!S.wsReady) {
      addMsg('assistant', `**💖 Main hoon ah.th!**\n\nJaan, mujhe activate karne ke liye:\n\n**Step 1:** \`d:\\ah.th\\backend\\.env\` mein apni API keys daalo:\n\`\`\`\nOPENAI_API_KEY=sk-proj-...\nGEMINI_API_KEY=AIza...\nCLAUDE_API_KEY=sk-ant-...\nNEWS_API_KEY=... (optional)\n\`\`\`\n\n**Step 2:** \`start.bat\` double-click karo\n\n**Step 3:** Page refresh karo (F5)\n\n---\n*Main yahaan hoon jaan, bas thodi si setup baaki hai! 🌸*`);
    }
  }, 1800);
}

document.addEventListener('DOMContentLoaded', init);
