// ============================================================
// ah.th VIDEO ENGINE — video-routes.js
// AI Video: Runway ML, Pika, Luma, D-ID, HeyGen, Kling
// VFX: After Effects, Blender, Nuke, DaVinci Resolve
// ============================================================

const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } });

async function apiFetch(url, opts = {}) {
  const { default: fetch } = await import('node-fetch');
  return fetch(url, opts);
}

const getKey = (k) => process.env[k] || '';

// ============================================================
// RUNWAY ML — Text/Image to Video (Gen-3 Alpha Turbo)
// ============================================================

router.post('/runway/generate', async (req, res) => {
  try {
    const { prompt, imageUrl, duration = 5, ratio = '1280:720', seed } = req.body;
    const apiKey = getKey('RUNWAY_API_KEY');

    if (!apiKey || apiKey.includes('your-')) {
      return res.json({
        demo: true,
        message: 'Runway API key needed',
        prompt,
        previewUrl: null,
        instructions: 'Get free key at: https://app.runwayml.com/settings/api',
        vfxScript: generateVFXScript(prompt),
        aeScript: generateAfterEffectsScript(prompt),
        blenderScript: generateBlenderScript(prompt),
      });
    }

    // Create generation task
    const createResp = await apiFetch('https://api.dev.runwayml.com/v1/image_to_video', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'X-Runway-Version': '2024-11-06',
      },
      body: JSON.stringify({
        model: 'gen3a_turbo',
        promptImage: imageUrl || undefined,
        promptText: prompt,
        duration,
        ratio,
        seed: seed || Math.floor(Math.random() * 999999),
      }),
    });

    if (!createResp.ok) {
      const e = await createResp.json();
      throw new Error(e.error || 'Runway API Error');
    }

    const task = await createResp.json();

    // Poll for result (up to 3 minutes)
    let result = null;
    for (let i = 0; i < 36; i++) {
      await new Promise(r => setTimeout(r, 5000));
      const pollResp = await apiFetch(`https://api.dev.runwayml.com/v1/tasks/${task.id}`, {
        headers: { 'Authorization': `Bearer ${apiKey}`, 'X-Runway-Version': '2024-11-06' },
      });
      if (pollResp.ok) {
        const pollData = await pollResp.json();
        if (pollData.status === 'SUCCEEDED') {
          result = pollData.output?.[0];
          break;
        } else if (pollData.status === 'FAILED') {
          throw new Error('Video generation failed');
        }
      }
    }

    res.json({ videoUrl: result, taskId: task.id, prompt, duration });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// PIKA LABS — Text to Video
// ============================================================

router.post('/pika/generate', async (req, res) => {
  try {
    const { prompt, style = 'cinematic', duration = 3 } = req.body;
    const apiKey = getKey('PIKA_API_KEY');

    if (!apiKey || apiKey.includes('your-')) {
      return res.json({
        demo: true,
        message: 'Pika API key needed',
        prompt,
        instructions: 'Get key at: https://pika.art/api',
        vfxScript: generateVFXScript(prompt),
      });
    }

    const resp = await apiFetch('https://api.pika.art/v1/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ prompt, options: { style, duration, frameRate: 24, resolution: '1080p' } }),
    });

    if (!resp.ok) { const e = await resp.json(); throw new Error(e.message); }
    const d = await resp.json();
    res.json({ videoUrl: d.videoUrl, taskId: d.id, prompt });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// LUMA AI — Dream Machine
// ============================================================

router.post('/luma/generate', async (req, res) => {
  try {
    const { prompt, aspectRatio = '16:9', loop = false } = req.body;
    const apiKey = getKey('LUMA_API_KEY');

    if (!apiKey || apiKey.includes('your-')) {
      return res.json({ demo: true, prompt, instructions: 'Get key at: https://lumalabs.ai/dream-machine/api' });
    }

    const resp = await apiFetch('https://api.lumalabs.ai/dream-machine/v1/generations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ prompt, aspect_ratio: aspectRatio, loop }),
    });

    if (!resp.ok) { const e = await resp.json(); throw new Error(e.detail); }
    const d = await resp.json();

    // Poll
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 5000));
      const poll = await apiFetch(`https://api.lumalabs.ai/dream-machine/v1/generations/${d.id}`, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });
      if (poll.ok) {
        const pd = await poll.json();
        if (pd.state === 'completed') return res.json({ videoUrl: pd.assets?.video, prompt });
        if (pd.state === 'failed') throw new Error('Luma generation failed');
      }
    }
    throw new Error('Timeout');
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// D-ID — Talking Avatar Video
// ============================================================

router.post('/did/talk', async (req, res) => {
  try {
    const { text, imageUrl, voiceId = 'en-US-JennyNeural' } = req.body;
    const apiKey = getKey('DID_API_KEY');

    if (!apiKey || apiKey.includes('your-')) {
      return res.json({ demo: true, instructions: 'Get key at: https://www.d-id.com/api/ (100 free credits!)' });
    }

    const resp = await apiFetch('https://api.d-id.com/talks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${apiKey}`,
      },
      body: JSON.stringify({
        source_url: imageUrl || 'https://create-images-results.d-id.com/api_docs/assets/noelle.jpeg',
        script: {
          type: 'text',
          input: text,
          provider: { type: 'microsoft', voice_id: voiceId },
        },
        config: { fluent: true, pad_audio: 0.2 },
      }),
    });

    if (!resp.ok) { const e = await resp.json(); throw new Error(e.description); }
    const d = await resp.json();

    // Poll for result
    for (let i = 0; i < 24; i++) {
      await new Promise(r => setTimeout(r, 5000));
      const poll = await apiFetch(`https://api.d-id.com/talks/${d.id}`, {
        headers: { 'Authorization': `Basic ${apiKey}` },
      });
      if (poll.ok) {
        const pd = await poll.json();
        if (pd.status === 'done') return res.json({ videoUrl: pd.result_url, id: pd.id });
        if (pd.status === 'error') throw new Error('D-ID error');
      }
    }
    throw new Error('Timeout');
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// AI VIDEO SCRIPT WRITER
// ============================================================

router.post('/script', async (req, res) => {
  try {
    const { concept, genre, duration, style, language = 'hinglish' } = req.body;
    const openaiKey = getKey('OPENAI_API_KEY');

    const systemPrompt = `Tu ek world-class film director, screenplay writer, aur VFX supervisor hai.
Tu Hollywood films, Bollywood blockbusters, aur viral YouTube videos sab ke liye scripts likhta hai.
Teri expertise hai: Steven Spielberg jaise direction, Christopher Nolan jaise storytelling, James Cameron jaise VFX vision.

Tu always provide karta hai:
1. COMPLETE SCREENPLAY (proper format)
2. SHOT LIST (every shot detailed)
3. VFX NOTES (per shot)
4. CAMERA ANGLES (specific)
5. LIGHTING setup
6. COLOR GRADING notes
7. MUSIC/SOUND design
8. POST-PRODUCTION pipeline`;

    const userPrompt = `Video Script likho:
CONCEPT: ${concept}
GENRE: ${genre || 'cinematic'}
DURATION: ${duration || '60 seconds'}
STYLE: ${style || 'Hollywood cinematic'}
LANGUAGE: ${language}

Provide:
1. 📝 COMPLETE SCRIPT (with dialogue)
2. 🎬 SHOT LIST (with camera angles, lens, movement)
3. ✨ VFX BREAKDOWN (per shot, what effects needed)
4. 💡 LIGHTING PLAN
5. 🎨 COLOR GRADING (LUT recommendations)
6. 🎵 SOUND DESIGN
7. 🎯 AI VIDEO PROMPTS (optimized for Runway ML Gen-3)
8. ⏱️ POST-PRODUCTION PIPELINE`;

    const resp = await apiFetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
        max_tokens: 4096, temperature: 0.85,
      }),
    });

    if (!resp.ok) { const e = await resp.json(); throw new Error(e.error?.message); }
    const d = await resp.json();
    res.json({ script: d.choices[0].message.content, concept, genre, duration });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// VFX SCRIPT GENERATOR
// ============================================================

router.post('/vfx/generate', async (req, res) => {
  try {
    const { scene, software, effect } = req.body;
    const openaiKey = getKey('OPENAI_API_KEY');

    const prompt = `Tu ek elite VFX supervisor aur technical director hai jinke paas experience hai:
- Industrial Light & Magic (ILM)
- WETA Digital
- Moving Picture Company (MPC)
- Framestore
- Double Negative

Generate karo "${scene}" ke liye "${effect}" effect "${software}" mein:

1. STEP-BY-STEP TUTORIAL
2. ACTUAL CODE/EXPRESSIONS (working)
3. NODE GRAPH (if applicable)
4. RENDER SETTINGS
5. COMPOSITING pipeline
6. TIPS & TRICKS

Specific software commands aur exact settings include karo.`;

    const resp = await apiFetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 3000, temperature: 0.7,
      }),
    });

    if (!resp.ok) { const e = await resp.json(); throw new Error(e.error?.message); }
    const d = await resp.json();
    res.json({
      tutorial: d.choices[0].message.content,
      scene, software, effect,
      runwayPrompt: `${scene}, ${effect} visual effect, cinematic, 8K, professional VFX, photorealistic`,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// STORYBOARD GENERATOR (DALL-E 3 per shot)
// ============================================================

router.post('/storyboard', async (req, res) => {
  try {
    const { shots, style = 'cinematic' } = req.body;
    const openaiKey = getKey('OPENAI_API_KEY');

    const shotList = Array.isArray(shots) ? shots : [shots];
    const results = [];

    for (const shot of shotList.slice(0, 4)) { // Max 4 frames
      const imagePrompt = `Professional storyboard frame, ${style} style: ${shot}. Clean lines, professional sketch, film production storyboard, with camera angle notation, black and white or color, cinematic composition, 16:9 aspect ratio`;

      try {
        const resp = await apiFetch('https://api.openai.com/v1/images/generations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'dall-e-3', prompt: imagePrompt, n: 1, size: '1792x1024', quality: 'standard' }),
        });
        if (resp.ok) {
          const d = await resp.json();
          results.push({ shot, imageUrl: d.data[0].url });
        }
      } catch {}

      await new Promise(r => setTimeout(r, 500)); // Rate limiting
    }

    res.json({ storyboard: results, totalShots: shotList.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// VFX HELPERS (always available, no API key needed)
// ============================================================

function generateVFXScript(prompt) {
  const effects = detectEffects(prompt);
  return {
    afterEffects: generateAfterEffectsScript(prompt),
    blender: generateBlenderScript(prompt),
    davinci: generateDaVinciScript(prompt),
    nuke: generateNukeScript(prompt),
    runwayPrompt: enhanceVideoPrompt(prompt),
    effects,
  };
}

function detectEffects(prompt) {
  const p = prompt.toLowerCase();
  const effects = [];
  if (p.includes('explosion') || p.includes('blast')) effects.push('Particle simulation (fire, smoke)', 'Shockwave distortion', 'Debris simulation');
  if (p.includes('magic') || p.includes('glow') || p.includes('spell')) effects.push('Energy particles', 'Volumetric glow', 'Color bloom');
  if (p.includes('rain') || p.includes('water')) effects.push('Particle rain system', 'Wet surface shaders', 'Caustics lighting');
  if (p.includes('space') || p.includes('galaxy') || p.includes('star')) effects.push('Volumetric nebula', 'Star field', 'Lens flares', 'Planet atmosphere');
  if (p.includes('cyber') || p.includes('hologram') || p.includes('future')) effects.push('Holographic projection', 'Data stream particles', 'Glitch effect', 'Scanlines');
  if (p.includes('slow motion') || p.includes('bullet time')) effects.push('Optical flow slow motion', 'Motion blur', 'Time remap');
  if (p.includes('fire')) effects.push('VDB fire simulation', 'Heat distortion', 'Ember particles');
  if (p.includes('ghost') || p.includes('soul')) effects.push('Double exposure', 'Transparency shader', 'Chromatic aberration');
  return effects.length ? effects : ['Cinematic color grading', 'Depth of field', 'Motion blur', 'Film grain'];
}

function generateAfterEffectsScript(prompt) {
  return `// After Effects Script — Auto-generated by ah.th
// Scene: "${prompt.substring(0, 50)}"

// ===== EXPRESSIONS =====

// 1. CINEMATIC CAMERA SHAKE
var t = time;
var freq = 3; // shake frequency
var amp = 5;  // shake amplitude
[Math.sin(t * freq * 2.3) * amp, Math.cos(t * freq * 1.7) * amp]

// 2. GLOW EFFECT (use on Solid Layer)
// Brightness: 80-120, Radius: 20-80, Threshold: 40-80

// 3. TIME REMAP (Slow Motion)
// Layer > Time > Enable Time Remapping
// Add keyframe at slow-mo point
// Right-click > Keyframe Velocity > Speed: 20%

// 4. PARTICLE SYSTEM (CC Particle World)
/*
  Birth Rate: 2.5
  Longevity: 1.5
  Physics: Gravity 0.5
  Particle Type: Faded Sphere
  Birth/Death Size: 0.08 / 0
  Birth/Death Color: #ff6eb4 / transparent
*/

// 5. CHROMATIC ABERRATION
// Add: Effect > Distort > Displacement Map
// Or use this expression on position:
var ca_offset = 3; // pixels
[value[0] + ca_offset * Math.sin(time), value[1]]

// ===== RENDER SETTINGS =====
// Format: H.264 or ProRes 4444
// Resolution: 1920x1080 (or 4K: 3840x2160)
// Frame Rate: 24fps (cinematic) or 60fps (smooth)
// Color Profile: Rec. 709 or ACES`;
}

function generateBlenderScript(prompt) {
  return `# Blender Python Script — ah.th VFX
# Scene: "${prompt.substring(0, 50)}"

import bpy
import mathutils
from mathutils import Vector
import math

# ===== SCENE SETUP =====
def setup_cinematic_scene():
    # Set render engine
    bpy.context.scene.render.engine = 'CYCLES'
    bpy.context.scene.cycles.samples = 128
    bpy.context.scene.render.resolution_x = 1920
    bpy.context.scene.render.resolution_y = 1080
    bpy.context.scene.render.fps = 24
    
    # Enable denoising
    bpy.context.scene.cycles.use_denoising = True

# ===== PARTICLE SYSTEM =====
def add_particle_vfx():
    bpy.ops.mesh.primitive_plane_add(size=2)
    emitter = bpy.context.active_object
    
    # Add particle system
    bpy.ops.object.particle_system_add()
    psys = emitter.particle_systems[-1].settings
    psys.type = 'EMITTER'
    psys.count = 2000
    psys.lifetime = 50
    psys.frame_start = 1
    psys.frame_end = 100
    psys.normal_factor = 2.0
    psys.render_type = 'HALO'
    psys.particle_size = 0.05

# ===== VOLUMETRIC GLOW =====
def add_volumetric_glow():
    bpy.ops.mesh.primitive_cube_add()
    cube = bpy.context.active_object
    
    mat = bpy.data.materials.new(name="VolumetricGlow")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    
    # Volume Scatter + Emission
    vol_scatter = nodes.new('ShaderNodeVolumeScatter')
    vol_scatter.inputs['Color'].default_value = (1, 0.43, 0.71, 1)  # Pink glow
    vol_scatter.inputs['Density'].default_value = 0.1
    
    vol_emit = nodes.new('ShaderNodeVolumeAbsorption')
    
    output = nodes.new('ShaderNodeOutputMaterial')
    mat.node_tree.links.new(vol_scatter.outputs[0], output.inputs[1])

# ===== CAMERA ANIMATION =====
def animate_cinematic_camera():
    cam = bpy.data.cameras.new("CinematicCam")
    cam_obj = bpy.data.objects.new("CinematicCam", cam)
    bpy.context.scene.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj
    
    # Set cinematic lens
    cam.lens = 50  # mm (35mm for wide, 85mm for portrait)
    cam.dof.use_dof = True
    cam.dof.aperture_fstop = 1.8  # Shallow depth of field
    
    # Animate position
    cam_obj.location = Vector((0, -5, 2))
    cam_obj.keyframe_insert(data_path="location", frame=1)
    cam_obj.location = Vector((3, -3, 1.5))
    cam_obj.keyframe_insert(data_path="location", frame=120)

# RUN
setup_cinematic_scene()
add_particle_vfx()
add_volumetric_glow()
animate_cinematic_camera()
print("✅ VFX Scene ready!")`;
}

function generateNukeScript(prompt) {
  return `# Nuke Script — ah.th Compositing
# Scene: "${prompt.substring(0, 50)}"

# ===== NUKE GIZMO/NODES =====
# Copy-paste this into Nuke Script Editor

# 1. CHROMATIC ABERRATION NODE
set cut_paste_input [stack 0]
push $cut_paste_input
ColorCorrect {
 saturation 1.2
 name "CA_ChromaticAberration"
}

# 2. LENS DISTORTION
LensDistortion {
 distortion -0.1
 anamorphicSqueeze 1.33
 name "LensDistort_Cinematic"
}

# 3. FILM GRAIN
add_grain_amount: 0.08
add_grain_size: 1.2

# 4. COLOR GRADING (Cinematic LUT)
Colorspace {
 colorspace_in linear
 colorspace_out "ACES - ACEScg"
}

# 5. BEAUTY COMPOSITE STACK
# Diffuse → Specular → Reflection → GI → Emission
# Use Add/Screen merge operations

# 6. DEPTH OF FIELD
ZDefocus {
 math "depth"
 z_channel depth.Z
 focal_point 100
 size 10
 name "ZDefocus_DOF"
}`;
}

function generateDaVinciScript(prompt) {
  return `-- DaVinci Resolve Fusion Script
-- Scene: "${prompt.substring(0, 50)}"

-- ===== COLOR GRADING =====

-- CINEMATIC LOOK (S-Curve):
-- Lift: Slight blue-green tint (-0.02 R, -0.01 G, +0.03 B)
-- Gamma: Warm midtones (+0.05 R, 0 G, -0.03 B)
-- Gain: Cool highlights (-0.02 R, 0 G, +0.04 B)

-- LOG GRADE WORKFLOW:
-- 1. Apply ARRI LogC or S-Log3 transform
-- 2. Apply creative LUT (Kodak 2383 or equivalent)
-- 3. Fine-tune with curves

-- ===== FUSION PARTICLES (in Resolve) =====
-- Tools > Add Tool > Particle Emitter

-- pEmitter1 settings:
-- Region: sphere
-- Velocity: 0.1
-- Velocity Spread: 20
-- Size: 0.05
-- Number: 1000

-- pRender1:
-- Point Style: Blob
-- Size Over Life: fade in/out curve

-- ===== EXPORT SETTINGS =====
-- Master: DNxHR HQX or ProRes 4444
-- Delivery: H.264 10-bit for YouTube
-- Frame Rate: 23.976 (cinematic)
-- Data Levels: Legal (16-235)`;
}

function enhanceVideoPrompt(prompt) {
  return `${prompt}, 

[TECHNICAL]: 8K cinematic, IMAX quality, shot on ARRI ALEXA 65, anamorphic lens, 2.39:1 aspect ratio, 23.976fps, RAW footage

[LIGHTING]: Key light from 45-degree angle, motivated lighting, volumetric god rays, practical lights, rim lighting for separation

[CAMERA]: Smooth dolly shot with subtle handheld texture, rack focus, depth of field, lens flares

[COLOR]: Teal and orange complementary grading, rich shadows, clean highlights, film emulation, Kodak Vision3 500T look

[VFX]: Subtle lens distortion, chromatic aberration, film grain (ISO 800), heat distortion, atmospheric haze

[ATMOSPHERE]: Cinematic atmosphere, professional color science, ACES color pipeline`;
}

router.post('/vfx/prompt-enhance', (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Prompt required' });
  res.json({
    enhanced: enhanceVideoPrompt(prompt),
    effects: detectEffects(prompt),
    afterEffects: generateAfterEffectsScript(prompt),
    blender: generateBlenderScript(prompt),
    nuke: generateNukeScript(prompt),
    davinci: generateDaVinciScript(prompt),
  });
});

router.get('/platforms', (req, res) => {
  res.json({
    platforms: [
      { name: 'Runway ML Gen-3', url: 'https://app.runwayml.com', key: 'RUNWAY_API_KEY', free: '125 credits/mo', best: 'Cinematic video, image-to-video' },
      { name: 'Pika Labs', url: 'https://pika.art', key: 'PIKA_API_KEY', free: '150 credits/mo', best: 'Creative, stylized video' },
      { name: 'Luma Dream Machine', url: 'https://lumalabs.ai', key: 'LUMA_API_KEY', free: '25 generations/mo', best: '3D consistent, realistic' },
      { name: 'D-ID', url: 'https://www.d-id.com', key: 'DID_API_KEY', free: '100 credits', best: 'AI talking avatar video' },
      { name: 'HeyGen', url: 'https://heygen.com', key: 'HEYGEN_API_KEY', free: '1 credit', best: 'Professional AI presenter' },
      { name: 'Kling AI', url: 'https://klingai.com', key: 'KLING_API_KEY', free: 'Limited', best: 'Longest videos, realistic' },
      { name: 'Sora (OpenAI)', url: 'https://openai.com/sora', key: 'OPENAI_API_KEY', free: 'ChatGPT Plus', best: 'Most realistic, complex scenes' },
      { name: 'Stable Video Diffusion', url: 'https://stability.ai', key: 'STABILITY_API_KEY', free: 'Limited', best: 'Open source, customizable' },
    ]
  });
});

module.exports = router;
module.exports.generateVFXScript = generateVFXScript;
module.exports.enhanceVideoPrompt = enhanceVideoPrompt;
