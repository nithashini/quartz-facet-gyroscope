(() => {
  'use strict';

  // =========================================================================
  // CONSTANTS & STORAGE
  // =========================================================================
  const CANVAS_W = 1100;
  const CANVAS_H = 620;
  const EMITTER_X = 550;
  const EMITTER_Y = 572;
  const MIN_AIM_DEG = -76;
  const MAX_AIM_DEG = 76;
  const ORB_SPEED = 560;
  const ORB_RADIUS = 9;
  const MAX_BOUNCES = 10;
  const MAX_ORB_TIME = 8.5;
  const STORAGE_KEY = 'qfg_crystal_stabilizer_save_v1';

  const STATE = {
    MENU: 'MENU',
    LEVEL_SELECT: 'LEVEL_SELECT',
    HOW_TO: 'HOW_TO',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    VICTORY_ANIM: 'VICTORY_ANIM',
    WIN: 'WIN',
    GAMEOVER: 'GAMEOVER'
  };

  // =========================================================================
  // LEVEL DEFINITIONS (5 DISTINCT PLAYABLE SECTORS)
  // =========================================================================
  const LEVELS = [
    {
      id: 1,
      name: 'CRYSTAL AWAKENING',
      tag: 'TUTORIAL',
      description: 'Learn indirect neon-wall rebounds to awaken a two-node gyroscope and stabilize one tilting platform.',
      lives: 4,
      timeLimit: 0, // Count up
      joltInterval: 11.0,
      joltDamage: 2,
      minTutorialStability: 30,
      theme: {
        bgTop: '#0d092a',
        bgMid: '#181047',
        bgBot: '#091536',
        crystalA: '#22d3ee',
        crystalB: '#a855f7',
        crystalC: '#6366f1'
      },
      platforms: [
        { x: 550, y: 96, width: 250, height: 18, stability: 64, tilt: 0.16, nodeIds: [0, 1] }
      ],
      nodes: [
        { id: 0, x: 310, y: 195, radius: 25, color: '#22d3ee' },
        { id: 1, x: 790, y: 195, radius: 25, color: '#c084fc' }
      ],
      bumpers: [
        { x1: 125, y1: 215, x2: 155, y2: 455, color: '#22d3ee' },
        { x1: 975, y1: 215, x2: 945, y2: 455, color: '#e879f9' }
      ],
      blockers: [
        { x1: 365, y1: 382, x2: 492, y2: 358 },
        { x1: 608, y1: 358, x2: 735, y2: 382 }
      ],
      shards: []
    },
    {
      id: 2,
      name: 'RESONANCE CHAMBER',
      tag: 'STANDARD',
      description: 'Time your rebounds past moving crystal shards and stabilize two tilting platforms under seismic jolts.',
      lives: 3,
      timeLimit: 0,
      joltInterval: 7.2,
      joltDamage: 7,
      theme: {
        bgTop: '#07152e',
        bgMid: '#12184a',
        bgBot: '#1b0c35',
        crystalA: '#38bdf8',
        crystalB: '#2dd4bf',
        crystalC: '#c084fc'
      },
      platforms: [
        { x: 280, y: 92, width: 205, height: 18, stability: 68, tilt: -0.18, nodeIds: [0] },
        { x: 820, y: 92, width: 205, height: 18, stability: 68, tilt: 0.18, nodeIds: [1] }
      ],
      nodes: [
        { id: 0, x: 280, y: 210, radius: 24, color: '#2dd4bf' },
        { id: 1, x: 820, y: 210, radius: 24, color: '#38bdf8' }
      ],
      bumpers: [
        { x1: 88, y1: 235, x2: 124, y2: 485, color: '#2dd4bf' },
        { x1: 1012, y1: 235, x2: 976, y2: 485, color: '#38bdf8' },
        { x1: 390, y1: 185, x2: 455, y2: 270, color: '#a855f7' },
        { x1: 710, y1: 185, x2: 645, y2: 270, color: '#a855f7' }
      ],
      blockers: [
        { x1: 335, y1: 398, x2: 550, y2: 332 },
        { x1: 550, y1: 332, x2: 765, y2: 398 }
      ],
      shards: [
        { type: 'patrol', x1: 185, y1: 315, x2: 375, y2: 315, speed: 0.95, phase: 0, radius: 19 },
        { type: 'patrol', x1: 915, y1: 315, x2: 725, y2: 315, speed: 0.95, phase: 1.8, radius: 19 }
      ]
    },
    {
      id: 3,
      name: 'GEODE MAZE',
      tag: 'TACTICAL',
      description: 'Navigate complex maze reflectors to charge three gyroscope nodes and tame three pitched platforms.',
      lives: 3,
      timeLimit: 0,
      joltInterval: 6.4,
      joltDamage: 8,
      theme: {
        bgTop: '#19082e',
        bgMid: '#240f4a',
        bgBot: '#091632',
        crystalA: '#f472b6',
        crystalB: '#a855f7',
        crystalC: '#22d3ee'
      },
      platforms: [
        { x: 215, y: 84, width: 175, height: 17, stability: 70, tilt: -0.22, nodeIds: [0] },
        { x: 550, y: 76, width: 190, height: 17, stability: 66, tilt: 0.14, nodeIds: [1] },
        { x: 885, y: 84, width: 175, height: 17, stability: 70, tilt: 0.24, nodeIds: [2] }
      ],
      nodes: [
        { id: 0, x: 205, y: 215, radius: 23, color: '#22d3ee' },
        { id: 1, x: 550, y: 180, radius: 24, color: '#f472b6' },
        { id: 2, x: 895, y: 215, radius: 23, color: '#c084fc' }
      ],
      bumpers: [
        { x1: 75, y1: 230, x2: 112, y2: 485, color: '#22d3ee' },
        { x1: 1025, y1: 230, x2: 988, y2: 485, color: '#c084fc' },
        { x1: 135, y1: 115, x2: 265, y2: 145, color: '#f472b6' },
        { x1: 965, y1: 115, x2: 835, y2: 145, color: '#f472b6' },
        { x1: 318, y1: 292, x2: 392, y2: 215, color: '#a855f7' },
        { x1: 782, y1: 292, x2: 708, y2: 215, color: '#a855f7' }
      ],
      blockers: [
        { x1: 432, y1: 274, x2: 668, y2: 274 },
        { x1: 300, y1: 410, x2: 432, y2: 350 },
        { x1: 800, y1: 410, x2: 668, y2: 350 }
      ],
      shards: [
        { type: 'patrol', x1: 235, y1: 335, x2: 385, y2: 445, speed: 1.15, phase: 0.2, radius: 18 },
        { type: 'patrol', x1: 865, y1: 335, x2: 715, y2: 445, speed: 1.15, phase: 2.3, radius: 18 },
        { type: 'patrol', x1: 395, y1: 158, x2: 705, y2: 158, speed: 1.05, phase: 1.1, radius: 17 }
      ]
    },
    {
      id: 4,
      name: 'QUARTZ STORM',
      tag: 'TIMED · HARD',
      description: 'Race the countdown timer through narrow channels and fast crystal shards to link four gyroscope nodes.',
      lives: 4,
      timeLimit: 95,
      joltInterval: 5.3,
      joltDamage: 8,
      theme: {
        bgTop: '#06122f',
        bgMid: '#1e1042',
        bgBot: '#290a38',
        crystalA: '#60a5fa',
        crystalB: '#f472b6',
        crystalC: '#22d3ee'
      },
      platforms: [
        { x: 215, y: 78, width: 170, height: 17, stability: 72, tilt: -0.21, nodeIds: [0, 1] },
        { x: 550, y: 72, width: 185, height: 17, stability: 72, tilt: 0.16, nodeIds: [1, 2] },
        { x: 885, y: 78, width: 170, height: 17, stability: 72, tilt: -0.24, nodeIds: [2, 3] }
      ],
      nodes: [
        { id: 0, x: 185, y: 285, radius: 22, color: '#22d3ee' },
        { id: 1, x: 375, y: 175, radius: 22, color: '#60a5fa' },
        { id: 2, x: 725, y: 175, radius: 22, color: '#e879f9' },
        { id: 3, x: 915, y: 285, radius: 22, color: '#f472b6' }
      ],
      bumpers: [
        { x1: 68, y1: 280, x2: 108, y2: 505, color: '#22d3ee' },
        { x1: 1032, y1: 280, x2: 992, y2: 505, color: '#f472b6' },
        { x1: 105, y1: 145, x2: 245, y2: 185, color: '#60a5fa' },
        { x1: 995, y1: 145, x2: 855, y2: 185, color: '#e879f9' },
        { x1: 492, y1: 220, x2: 432, y2: 315, color: '#22d3ee' },
        { x1: 608, y1: 220, x2: 668, y2: 315, color: '#f472b6' }
      ],
      blockers: [
        { x1: 285, y1: 425, x2: 425, y2: 365 },
        { x1: 815, y1: 425, x2: 675, y2: 365 },
        { x1: 485, y1: 142, x2: 615, y2: 142 }
      ],
      shards: [
        { type: 'patrol', x1: 195, y1: 380, x2: 340, y2: 235, speed: 1.45, phase: 0, radius: 17 },
        { type: 'patrol', x1: 905, y1: 380, x2: 760, y2: 235, speed: 1.45, phase: 1.7, radius: 17 },
        { type: 'orbit', cx: 550, cy: 295, rx: 95, ry: 55, speed: 1.55, phase: 0, radius: 17 },
        { type: 'orbit', cx: 550, cy: 295, rx: 95, ry: 55, speed: 1.55, phase: Math.PI, radius: 17 }
      ]
    },
    {
      id: 5,
      name: 'THE FINAL CORE',
      tag: 'BOSS SECTOR',
      description: 'Stabilize all four outer gyroscope nodes to breach the Central Crystal Core shield, then strike the Core via indirect rebound!',
      lives: 4,
      timeLimit: 120,
      joltInterval: 5.5,
      joltDamage: 8,
      hasCore: true,
      theme: {
        bgTop: '#140524',
        bgMid: '#24093d',
        bgBot: '#090e2b',
        crystalA: '#fbbf24',
        crystalB: '#f472b6',
        crystalC: '#22d3ee'
      },
      platforms: [
        { x: 215, y: 76, width: 170, height: 17, stability: 74, tilt: -0.22, nodeIds: [0, 1] },
        { x: 550, y: 68, width: 185, height: 17, stability: 74, tilt: 0.16, nodeIds: [1, 2] },
        { x: 885, y: 76, width: 170, height: 17, stability: 74, tilt: 0.24, nodeIds: [2, 3] }
      ],
      nodes: [
        { id: 0, x: 175, y: 245, radius: 22, color: '#22d3ee' },
        { id: 1, x: 365, y: 150, radius: 22, color: '#38bdf8' },
        { id: 2, x: 735, y: 150, radius: 22, color: '#e879f9' },
        { id: 3, x: 925, y: 245, radius: 22, color: '#f472b6' }
      ],
      core: { x: 550, y: 312, radius: 42 },
      bumpers: [
        { x1: 68, y1: 250, x2: 108, y2: 495, color: '#22d3ee' },
        { x1: 1032, y1: 250, x2: 992, y2: 495, color: '#f472b6' },
        { x1: 120, y1: 120, x2: 268, y2: 158, color: '#fbbf24' },
        { x1: 980, y1: 120, x2: 832, y2: 158, color: '#fbbf24' },
        { x1: 265, y1: 318, x2: 335, y2: 228, color: '#38bdf8' },
        { x1: 835, y1: 318, x2: 765, y2: 228, color: '#e879f9' }
      ],
      blockers: [
        { x1: 458, y1: 432, x2: 642, y2: 432 },
        { x1: 345, y1: 438, x2: 430, y2: 382 },
        { x1: 755, y1: 438, x2: 670, y2: 382 }
      ],
      shards: [
        { type: 'orbit', cx: 550, cy: 312, rx: 98, ry: 74, speed: 1.75, phase: 0, radius: 17 },
        { type: 'orbit', cx: 550, cy: 312, rx: 98, ry: 74, speed: 1.75, phase: Math.PI, radius: 17 },
        { type: 'patrol', x1: 185, y1: 388, x2: 332, y2: 388, speed: 1.65, phase: 0.4, radius: 16 },
        { type: 'patrol', x1: 915, y1: 388, x2: 768, y2: 388, speed: 1.65, phase: 2.1, radius: 16 }
      ]
    }
  ];

  // =========================================================================
  // PROCEDURAL WEB AUDIO ENGINE (MUSIC + CRYSTAL SFX)
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.masterGain = null;
      this.ambientGain = null;
      this.ambientTimer = null;
      this.ambientRunning = false;
      this.noteIndex = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.5 : 0;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.22;
      this.ambientGain.connect(this.masterGain);
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.enabled ? 0.5 : 0, this.ctx.currentTime, 0.04);
      }
      if (this.enabled) {
        this.startAmbient();
      }
    }

    startAmbient() {
      this.init();
      if (!this.ctx || this.ambientRunning) return;
      this.ambientRunning = true;
      const scale = [220, 261.63, 329.63, 392.0, 440, 523.25, 659.25, 587.33];
      const step = () => {
        if (!this.ambientRunning) return;
        if (this.enabled && this.ctx && this.ctx.state === 'running') {
          const freq = scale[this.noteIndex % scale.length];
          this.noteIndex++;
          this._playTone(freq, 2.6, 'sine', 0.09, this.ambientGain, 0.35);
          if (this.noteIndex % 4 === 0) {
            this._playTone(freq * 0.5, 3.8, 'triangle', 0.06, this.ambientGain, 0.6);
          }
        }
        this.ambientTimer = window.setTimeout(step, 1900);
      };
      step();
    }

    _playTone(freq, dur, type = 'sine', vol = 0.2, dest = null, attack = 0.015, freqEnd = null) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(dest || this.masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    playLaunch() {
      this._playTone(280, 0.18, 'triangle', 0.22, null, 0.01, 660);
    }

    playBumperHit(rebounds = 1) {
      const pitch = 520 * Math.pow(1.12, Math.min(rebounds - 1, 6));
      this._playTone(pitch, 0.24, 'sine', 0.25, null, 0.005);
      this._playTone(pitch * 1.5, 0.18, 'triangle', 0.12, null, 0.005);
    }

    playWallHit() {
      this._playTone(175, 0.1, 'triangle', 0.14, null, 0.005, 110);
    }

    playShieldDeflect() {
      this._playTone(300, 0.14, 'sawtooth', 0.12, null, 0.008, 170);
    }

    playNodeActivate() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        window.setTimeout(() => this._playTone(f, 0.42, 'sine', 0.22, null, 0.01), idx * 55);
      });
    }

    playPlatformStable() {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        window.setTimeout(() => this._playTone(f, 0.5, 'triangle', 0.2, null, 0.01), idx * 70);
      });
    }

    playShardHit() {
      this._playTone(220, 0.28, 'sawtooth', 0.24, null, 0.005, 72);
      this._playTone(880, 0.16, 'square', 0.12, null, 0.004, 240);
    }

    playJoltWarning() {
      this._playTone(145, 0.22, 'sine', 0.14, null, 0.02, 120);
    }

    playJoltImpact() {
      this._playTone(95, 0.42, 'sawtooth', 0.22, null, 0.01, 48);
    }

    playVictory(isFinal = false) {
      const notes = isFinal
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
        : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        window.setTimeout(() => this._playTone(f, 0.55, 'sine', 0.24, null, 0.015), idx * 95);
      });
    }

    playGameOver() {
      [392, 329.63, 261.63, 196].forEach((f, idx) => {
        window.setTimeout(() => this._playTone(f, 0.42, 'triangle', 0.2, null, 0.01), idx * 120);
      });
    }
  }

  const audio = new SoundEngine();

  // =========================================================================
  // PERSISTENCE (localStorage)
  // =========================================================================
  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1)),
          bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
          soundEnabled: parsed.soundEnabled !== false
        };
      }
    } catch (_) {
      // Ignore storage errors in restricted modes
    }
    return { unlockedLevel: 1, bestScores: {}, soundEnabled: true };
  }

  function writeSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (_) {
      // Ignore storage errors
    }
  }

  const saveData = loadSave();
  audio.setEnabled(saveData.soundEnabled);

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const hudEl = document.getElementById('hud');
  const controlBarEl = document.getElementById('control-bar');

  const overlays = {
    menu: document.getElementById('menu-screen'),
    levels: document.getElementById('level-select-screen'),
    howto: document.getElementById('how-to-screen'),
    pause: document.getElementById('pause-screen'),
    win: document.getElementById('win-screen'),
    gameover: document.getElementById('gameover-screen')
  };

  const hudLevelText = document.getElementById('hud-level-text');
  const hudScore = document.getElementById('hud-score');
  const hudTimerPill = document.getElementById('hud-timer-pill');
  const hudTimerLabel = document.getElementById('hud-timer-label');
  const hudTimer = document.getElementById('hud-timer');
  const hudStabilityPct = document.getElementById('hud-stability-pct');
  const hudStabilityBar = document.getElementById('hud-stability-bar');
  const hudLives = document.getElementById('hud-lives');
  const hudOrbStatus = document.getElementById('hud-orb-status');
  const hudProgressText = document.getElementById('hud-progress-text');
  const hudProgressDots = document.getElementById('hud-progress-dots');

  const dialEl = document.getElementById('gyro-dial');
  const dialThumb = document.getElementById('dial-thumb');
  const dialAngleText = document.getElementById('dial-angle-text');
  const btnLaunch = document.getElementById('btn-launch');

  const levelGridEl = document.getElementById('level-grid');

  // =========================================================================
  // GEOMETRY & COLLISION HELPERS
  // =========================================================================
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function closestPointOnSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return { x: x1, y: y1, t: 0 };
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return { x: x1 + t * dx, y: y1 + t * dy, t };
  }

  function collideCircleSegment(cx, cy, r, x1, y1, x2, y2, segThickness) {
    const cp = closestPointOnSegment(cx, cy, x1, y1, x2, y2);
    const dx = cx - cp.x;
    const dy = cy - cp.y;
    const dist = Math.hypot(dx, dy);
    const minDist = r + segThickness;
    if (dist < minDist && dist > 1e-6) {
      return {
        hit: true,
        nx: dx / dist,
        ny: dy / dist,
        overlap: minDist - dist,
        cx: cp.x,
        cy: cp.y
      };
    }
    return { hit: false };
  }

  function reflectVelocity(vx, vy, nx, ny, restitution = 1) {
    const dot = vx * nx + vy * ny;
    if (dot >= 0) return { vx, vy, bounced: false };
    return {
      vx: (vx - 2 * dot * nx) * restitution,
      vy: (vy - 2 * dot * ny) * restitution,
      bounced: true
    };
  }

  // =========================================================================
  // AMBIENT CAVE BACKGROUND CRYSTAL DATA
  // =========================================================================
  const caveStars = Array.from({ length: 48 }, () => ({
    x: Math.random() * CANVAS_W,
    y: Math.random() * CANVAS_H,
    r: 0.9 + Math.random() * 2.1,
    phase: Math.random() * Math.PI * 2,
    speed: 0.7 + Math.random() * 1.4
  }));

  const caveClusters = [
    { x: 48, y: 120, scale: 1.0, rot: 0.35 },
    { x: 1052, y: 125, scale: 1.05, rot: -0.35 },
    { x: 42, y: 530, scale: 1.25, rot: 0.15 },
    { x: 1058, y: 530, scale: 1.25, rot: -0.18 },
    { x: 245, y: 34, scale: 0.85, rot: 2.95 },
    { x: 855, y: 34, scale: 0.85, rot: -2.95 },
    { x: 350, y: 598, scale: 0.75, rot: 0.08 },
    { x: 750, y: 598, scale: 0.75, rot: -0.08 }
  ];

  // =========================================================================
  // GAME RUNTIME STATE
  // =========================================================================
  const keys = { left: false, right: false };

  const game = {
    state: STATE.MENU,
    currentLevelIndex: 0,
    aimDeg: -38,
    emitterPrecession: 0,
    score: 0,
    lives: 3,
    maxLives: 3,
    elapsed: 0,
    timeRemaining: 0,
    joltTimer: 0,
    joltWarned: false,
    shakeTime: 0,
    shakeStrength: 0,
    globalTime: 0,
    orbCooldown: 0,
    orbStatusText: 'READY',
    orbStatusClass: 'status-ready',
    orb: null,
    platforms: [],
    nodes: [],
    bumpers: [],
    blockers: [],
    shards: [],
    core: null,
    particles: [],
    shockwaves: [],
    floatingTexts: [],
    victoryAnimTimer: 0,
    victoryRays: []
  };

  // =========================================================================
  // PARTICLE & FEEDBACK HELPERS
  // =========================================================================
  function spawnParticles(x, y, color, count = 16, speed = 170, life = 0.55) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.85);
      game.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.2 + Math.random() * 3.4,
        color,
        life,
        maxLife: life
      });
    }
  }

  function spawnShockwave(x, y, color, maxRadius = 70, duration = 0.45) {
    game.shockwaves.push({
      x,
      y,
      color,
      radius: 8,
      maxRadius,
      life: duration,
      maxLife: duration
    });
  }

  function addFloatingText(x, y, text, color = '#67e8f9') {
    game.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.25,
      maxLife: 1.25
    });
  }

  function triggerShake(strength = 7, duration = 0.25) {
    game.shakeStrength = Math.max(game.shakeStrength, strength);
    game.shakeTime = Math.max(game.shakeTime, duration);
  }

  // =========================================================================
  // LEVEL LOADING & RESET
  // =========================================================================
  function loadLevel(levelIndex) {
    const def = LEVELS[levelIndex];
    if (!def) return;

    game.currentLevelIndex = levelIndex;
    game.aimDeg = levelIndex === 0 ? -46 : 0;
    game.score = 0;
    game.lives = def.lives;
    game.maxLives = def.lives;
    game.elapsed = 0;
    game.timeRemaining = def.timeLimit || 0;
    game.joltTimer = def.joltInterval;
    game.joltWarned = false;
    game.shakeTime = 0;
    game.shakeStrength = 0;
    game.orbCooldown = 0;
    game.orb = null;
    game.particles = [];
    game.shockwaves = [];
    game.floatingTexts = [];
    game.victoryAnimTimer = 0;
    game.victoryRays = [];
    setOrbStatus('READY', 'status-ready');

    game.platforms = def.platforms.map((p) => ({
      ...p,
      initialTilt: p.tilt,
      targetTilt: p.tilt,
      locked: false,
      flash: 0
    }));

    game.nodes = def.nodes.map((n, idx) => ({
      ...n,
      active: false,
      rotA: idx * 1.1,
      rotB: -idx * 0.8,
      precessPhase: idx * 1.5,
      flash: 0,
      shieldFlash: 0
    }));

    game.bumpers = def.bumpers.map((b) => ({
      ...b,
      flash: 0
    }));

    game.blockers = def.blockers.map((b) => ({
      ...b,
      flash: 0
    }));

    game.shards = def.shards.map((s) => ({
      ...s,
      t: s.phase || 0,
      x: s.type === 'patrol' ? s.x1 : s.cx + Math.cos(s.phase || 0) * s.rx,
      y: s.type === 'patrol' ? s.y1 : s.cy + Math.sin(s.phase || 0) * s.ry,
      rot: 0
    }));

    game.core = def.hasCore
      ? {
          x: def.core.x,
          y: def.core.y,
          radius: def.core.radius,
          exposed: false,
          stabilized: false,
          rot: 0,
          flash: 0
        }
      : null;

    setState(STATE.PLAYING);
    updateAimUI();
    updateHUD();
    audio.startAmbient();
  }

  function setOrbStatus(text, cssClass) {
    game.orbStatusText = text;
    game.orbStatusClass = cssClass;
    hudOrbStatus.textContent = text;
    hudOrbStatus.className = `orb-badge ${cssClass}`;
  }

  // =========================================================================
  // STATE & SCREEN MANAGEMENT
  // =========================================================================
  function setState(nextState) {
    game.state = nextState;

    Object.values(overlays).forEach((el) => el.classList.remove('active'));
    const inPlayView =
      nextState === STATE.PLAYING ||
      nextState === STATE.PAUSED ||
      nextState === STATE.VICTORY_ANIM ||
      nextState === STATE.WIN ||
      nextState === STATE.GAMEOVER;

    hudEl.classList.toggle('hidden', !inPlayView);
    controlBarEl.classList.toggle('hidden', !inPlayView);

    if (nextState === STATE.MENU) overlays.menu.classList.add('active');
    if (nextState === STATE.LEVEL_SELECT) {
      renderLevelSelect();
      overlays.levels.classList.add('active');
    }
    if (nextState === STATE.HOW_TO) overlays.howto.classList.add('active');
    if (nextState === STATE.PAUSED) overlays.pause.classList.add('active');
    if (nextState === STATE.WIN) overlays.win.classList.add('active');
    if (nextState === STATE.GAMEOVER) overlays.gameover.classList.add('active');

    updateSoundButtons();
    updateLaunchButtonState();
  }

  function updateSoundButtons() {
    const label = `Sound: ${audio.enabled ? 'ON' : 'OFF'}`;
    document.getElementById('btn-sound-menu').textContent = label;
    document.getElementById('btn-pause-sound').textContent = label;
    document.getElementById('hud-sound-btn').textContent = audio.enabled ? '🔊' : '🔇';
  }

  function toggleSound() {
    saveData.soundEnabled = !audio.enabled;
    audio.setEnabled(saveData.soundEnabled);
    writeSave();
    updateSoundButtons();
  }

  function updateLaunchButtonState() {
    const canLaunch =
      game.state === STATE.PLAYING &&
      !game.orb &&
      game.orbCooldown <= 0;
    btnLaunch.disabled = !canLaunch;
  }

  function renderLevelSelect() {
    levelGridEl.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= saveData.unlockedLevel;
      const best = saveData.bestScores[lvl.id] || 0;

      const card = document.createElement('div');
      card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <div>
          <div class="level-top">
            <span class="level-num">LEVEL ${lvl.id}</span>
            <span class="level-tag">${lvl.tag}</span>
          </div>
          <h3>${lvl.name}</h3>
          <p class="level-desc">${lvl.description}</p>
        </div>
        <div>
          <div class="level-meta">
            <span>${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
            <span>BEST: <strong>${best}</strong></span>
          </div>
          <button class="btn ${unlocked ? 'btn-primary' : 'btn-ghost'} btn-sm" style="width:100%;margin-top:8px;" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? 'Launch Sector' : 'Complete Previous'}
          </button>
        </div>
      `;

      if (unlocked) {
        card.querySelector('button').addEventListener('click', () => loadLevel(idx));
      }
      levelGridEl.appendChild(card);
    });
  }

  // =========================================================================
  // AIMING & LAUNCHING
  // =========================================================================
  function getAimRadians() {
    // 0 deg = straight up (-PI/2)
    return (-90 + game.aimDeg) * (Math.PI / 180);
  }

  function setAimDeg(deg) {
    game.aimDeg = clamp(deg, MIN_AIM_DEG, MAX_AIM_DEG);
    updateAimUI();
  }

  function updateAimUI() {
    const pct = ((game.aimDeg - MIN_AIM_DEG) / (MAX_AIM_DEG - MIN_AIM_DEG)) * 100;
    dialThumb.style.left = `${pct}%`;
    const rounded = Math.round(game.aimDeg);
    dialAngleText.textContent = `AIM: ${rounded > 0 ? '+' : ''}${rounded}°`;
    dialEl.setAttribute('aria-valuenow', String(rounded));
  }

  function launchOrb() {
    if (game.state !== STATE.PLAYING || game.orb || game.orbCooldown > 0) return;
    const ang = getAimRadians();
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);

    game.orb = {
      x: EMITTER_X + dx * 28,
      y: EMITTER_Y + dy * 28,
      vx: dx * ORB_SPEED,
      vy: dy * ORB_SPEED,
      radius: ORB_RADIUS,
      charged: false,
      rebounds: 0,
      bounces: 0,
      age: 0,
      trail: []
    };

    setOrbStatus('UNCHARGED', 'status-uncharged');
    spawnParticles(game.orb.x, game.orb.y, '#67e8f9', 10, 120, 0.35);
    audio.playLaunch();
    updateLaunchButtonState();
  }

  // =========================================================================
  // HUD UPDATES
  // =========================================================================
  function getOverallStability() {
    if (!game.platforms.length) return 100;
    const sum = game.platforms.reduce((acc, p) => acc + p.stability, 0);
    return Math.round(sum / game.platforms.length);
  }

  function updateHUD() {
    const def = LEVELS[game.currentLevelIndex];
    if (!def) return;

    hudLevelText.textContent = `LVL ${def.id} · ${def.name}`;
    hudScore.textContent = String(game.score).padStart(4, '0');

    if (def.timeLimit > 0) {
      hudTimerLabel.textContent = 'LIMIT';
      hudTimer.textContent = formatTime(game.timeRemaining);
      hudTimerPill.classList.toggle('hud-timer-urgent', game.timeRemaining <= 15);
    } else {
      hudTimerLabel.textContent = 'TIME';
      hudTimer.textContent = formatTime(game.elapsed);
      hudTimerPill.classList.remove('hud-timer-urgent');
    }

    const stability = getOverallStability();
    hudStabilityPct.textContent = `${stability}%`;
    hudStabilityBar.style.width = `${clamp(stability, 0, 100)}%`;
    if (stability >= 70) {
      hudStabilityBar.style.background = 'linear-gradient(90deg, #22d3ee, #34d399)';
    } else if (stability >= 35) {
      hudStabilityBar.style.background = 'linear-gradient(90deg, #fbbf24, #f59e0b)';
    } else {
      hudStabilityBar.style.background = 'linear-gradient(90deg, #fb7185, #ef4444)';
    }

    // Lives
    hudLives.innerHTML = '';
    for (let i = 0; i < game.maxLives; i++) {
      const gem = document.createElement('span');
      gem.className = `life-gem ${i < game.lives ? '' : 'lost'}`;
      hudLives.appendChild(gem);
    }

    // Progress (nodes + optional core)
    const activeNodes = game.nodes.filter((n) => n.active).length;
    const totalTargets = game.nodes.length + (game.core ? 1 : 0);
    const doneTargets = activeNodes + (game.core && game.core.stabilized ? 1 : 0);
    hudProgressText.textContent = `${doneTargets}/${totalTargets}`;

    hudProgressDots.innerHTML = '';
    game.nodes.forEach((n) => {
      const dot = document.createElement('span');
      dot.className = `prog-dot ${n.active ? 'active' : ''}`;
      hudProgressDots.appendChild(dot);
    });
    if (game.core) {
      const coreDot = document.createElement('span');
      coreDot.className = `prog-dot core-dot ${game.core.stabilized ? 'active' : ''}`;
      hudProgressDots.appendChild(coreDot);
    }
  }

  // =========================================================================
  // GAMEPLAY LOGIC & PHYSICS SIMULATION
  // =========================================================================
  function getPlatformEndpoints(p) {
    const half = p.width * 0.5;
    const cos = Math.cos(p.tilt);
    const sin = Math.sin(p.tilt);
    return {
      x1: p.x - cos * half,
      y1: p.y - sin * half,
      x2: p.x + cos * half,
      y2: p.y + sin * half
    };
  }

  function applyExternalJolt() {
    const def = LEVELS[game.currentLevelIndex];
    let anyUnstable = false;

    game.platforms.forEach((p) => {
      if (p.locked) return;
      anyUnstable = true;
      const minFloor = def.minTutorialStability || 0;
      p.stability = Math.max(minFloor, p.stability - def.joltDamage);
      const tiltDir = p.initialTilt >= 0 ? 1 : -1;
      p.targetTilt = clamp(p.targetTilt + tiltDir * 0.06, -0.34, 0.34);
      p.flash = 1;
    });

    if (anyUnstable || (game.core && !game.core.stabilized)) {
      audio.playJoltImpact();
      triggerShake(6.5, 0.32);
      addFloatingText(550, 145, 'SEISMIC JOLT!', '#fb7185');
    }

    if (game.platforms.some((p) => !p.locked && p.stability <= 0)) {
      triggerGameOver('Platform stability reached critical failure (0%).');
    }
  }

  function refreshPlatformsFromNodes() {
    game.platforms.forEach((p) => {
      if (p.locked) return;
      const linked = p.nodeIds.map((id) => game.nodes.find((n) => n.id === id)).filter(Boolean);
      const activeCount = linked.filter((n) => n.active).length;
      if (linked.length > 0 && activeCount === linked.length) {
        p.locked = true;
        p.stability = 100;
        p.targetTilt = 0;
        p.flash = 1;
        game.score += 300;
        audio.playPlatformStable();
        spawnShockwave(p.x, p.y, '#34d399', 95, 0.55);
        spawnParticles(p.x, p.y, '#34d399', 22, 200, 0.65);
        addFloatingText(p.x, p.y - 26, 'PLATFORM STABILIZED!', '#34d399');
      }
    });

    const allOuterActive = game.nodes.every((n) => n.active);
    if (game.core && allOuterActive && !game.core.exposed) {
      game.core.exposed = true;
      game.core.flash = 1;
      audio.playPlatformStable();
      spawnShockwave(game.core.x, game.core.y, '#fbbf24', 120, 0.7);
      addFloatingText(game.core.x, game.core.y - 58, 'CORE EXPOSED! REBOUND TO STABILIZE!', '#fbbf24');
    }

    if (!game.core && game.platforms.every((p) => p.locked)) {
      completeLevel();
    }
  }

  function activateNode(node, orb) {
    node.active = true;
    node.flash = 1;
    const bankBonus = Math.max(0, (orb.rebounds - 1) * 75);
    const pts = 250 + bankBonus;
    game.score += pts;

    // Boost linked platforms immediately
    game.platforms.forEach((p) => {
      if (!p.locked && p.nodeIds.includes(node.id)) {
        const share = 100 / p.nodeIds.length;
        p.stability = Math.min(100, Math.round(p.stability + share * 0.75));
        p.targetTilt *= 0.45;
        p.flash = 1;
      }
    });

    audio.playNodeActivate();
    spawnShockwave(node.x, node.y, node.color, 80, 0.5);
    spawnParticles(node.x, node.y, node.color, 26, 230, 0.7);
    addFloatingText(
      node.x,
      node.y - 34,
      bankBonus > 0 ? `NODE LOCKED +${pts} (BANK BONUS!)` : `NODE LOCKED +${pts}`,
      '#67e8f9'
    );

    game.orb = null;
    game.orbCooldown = 0.25;
    setOrbStatus('READY', 'status-ready');
    refreshPlatformsFromNodes();
    updateLaunchButtonState();
    updateHUD();
  }

  function completeLevel() {
    const def = LEVELS[game.currentLevelIndex];
    const isFinal = Boolean(def.hasCore);

    if (isFinal) {
      game.state = STATE.VICTORY_ANIM;
      game.victoryAnimTimer = 0;
      game.victoryRays = Array.from({ length: 14 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / 14,
        width: 0.04 + Math.random() * 0.05,
        speed: (Math.random() - 0.5) * 0.45
      }));
      audio.playVictory(true);
      triggerShake(9, 0.5);
      return;
    }

    finalizeWinScreen();
  }

  function finalizeWinScreen() {
    const def = LEVELS[game.currentLevelIndex];
    const avgStability = getOverallStability();
    const stabBonus = avgStability * 4;
    const timeBonus = def.timeLimit > 0
      ? Math.round(game.timeRemaining * 10)
      : Math.max(50, Math.round(320 - game.elapsed * 3));
    const lifeBonus = game.lives * 150;
    const baseScore = game.score;
    const totalScore = baseScore + stabBonus + timeBonus + lifeBonus;
    game.score = totalScore;

    if (def.id >= saveData.unlockedLevel && def.id < LEVELS.length) {
      saveData.unlockedLevel = def.id + 1;
    }
    const prevBest = saveData.bestScores[def.id] || 0;
    if (totalScore > prevBest) {
      saveData.bestScores[def.id] = totalScore;
    }
    writeSave();

    document.getElementById('win-eyebrow').textContent = def.hasCore
      ? 'FINAL CORE HARMONIZED'
      : 'HARMONIC LOCK ACHIEVED';
    document.getElementById('win-title').textContent = def.hasCore
      ? 'CAVERN SAVED!'
      : `LEVEL ${def.id} COMPLETE`;
    document.getElementById('win-subtitle').textContent = def.hasCore
      ? 'All five geode sectors stabilized. Crystal resonance restored!'
      : `${def.name} stabilized. Next sector unlocked!`;

    document.getElementById('win-base-score').textContent = String(baseScore);
    document.getElementById('win-stab-bonus').textContent = `+${stabBonus}`;
    document.getElementById('win-time-bonus').textContent = `+${timeBonus + lifeBonus}`;
    document.getElementById('win-total-score').textContent = String(totalScore);

    const nextBtn = document.getElementById('btn-next-level');
    if (game.currentLevelIndex < LEVELS.length - 1) {
      nextBtn.textContent = 'Next Level →';
      nextBtn.style.display = 'block';
    } else {
      nextBtn.textContent = 'Play From Level 1';
      nextBtn.style.display = 'block';
    }

    audio.playVictory(Boolean(def.hasCore));
    setState(STATE.WIN);
    updateHUD();
  }

  function triggerGameOver(reason) {
    if (game.state === STATE.GAMEOVER || game.state === STATE.WIN) return;
    audio.playGameOver();
    const activeNodes = game.nodes.filter((n) => n.active).length;
    document.getElementById('gameover-reason').textContent = reason;
    document.getElementById('gameover-score').textContent = String(game.score);
    document.getElementById('gameover-nodes').textContent = `${activeNodes} / ${game.nodes.length}`;
    setState(STATE.GAMEOVER);
    updateHUD();
  }

  function shatterOrb(x, y) {
    spawnParticles(x, y, '#fb7185', 24, 240, 0.6);
    spawnShockwave(x, y, '#fb7185', 55, 0.35);
    triggerShake(6, 0.25);
    audio.playShardHit();
    game.orb = null;
    game.orbCooldown = 0.45;
    game.lives = Math.max(0, game.lives - 1);

    // Minor stability shock on shard hit
    const def = LEVELS[game.currentLevelIndex];
    game.platforms.forEach((p) => {
      if (!p.locked) {
        p.stability = Math.max(def.minTutorialStability || 0, p.stability - 4);
      }
    });

    if (game.lives <= 0) {
      setOrbStatus('SHATTERED', 'status-shattered');
      updateHUD();
      triggerGameOver('All resonant energy orbs were shattered by crystal shards.');
      return;
    }

    setOrbStatus('SHATTERED', 'status-shattered');
    addFloatingText(x, y - 16, 'SHARD HIT! -1 LIFE', '#fb7185');
    updateLaunchButtonState();
    updateHUD();
  }

  function updatePlaying(dt) {
    const def = LEVELS[game.currentLevelIndex];

    // Keyboard rotation
    const rotSpeed = 68;
    if (keys.left) setAimDeg(game.aimDeg - rotSpeed * dt);
    if (keys.right) setAimDeg(game.aimDeg + rotSpeed * dt);

    // Timers
    game.elapsed += dt;
    if (def.timeLimit > 0) {
      game.timeRemaining -= dt;
      if (game.timeRemaining <= 0) {
        game.timeRemaining = 0;
        updateHUD();
        triggerGameOver('Countdown expired before crystal resonance stabilized.');
        return;
      }
    }

    // Orb reload cooldown
    if (game.orbCooldown > 0) {
      game.orbCooldown = Math.max(0, game.orbCooldown - dt);
      if (game.orbCooldown === 0 && !game.orb) {
        setOrbStatus('READY', 'status-ready');
        updateLaunchButtonState();
      }
    }

    // External jolts
    if (def.joltInterval > 0) {
      game.joltTimer -= dt;
      if (game.joltTimer <= 1.5 && !game.joltWarned) {
        game.joltWarned = true;
        audio.playJoltWarning();
      }
      if (game.joltTimer <= 0) {
        game.joltTimer = def.joltInterval;
        game.joltWarned = false;
        applyExternalJolt();
        if (game.state !== STATE.PLAYING) return;
      }
    }

    // Update platforms tilt & flashes
    game.platforms.forEach((p) => {
      p.tilt = lerp(p.tilt, p.targetTilt, Math.min(1, dt * 4.5));
      p.flash = Math.max(0, p.flash - dt * 2.5);
    });

    // Update nodes rotation & precession
    game.nodes.forEach((n) => {
      const speedMult = n.active ? 2.2 : 1.0;
      n.rotA += dt * 1.35 * speedMult;
      n.rotB -= dt * 1.9 * speedMult;
      n.precessPhase += dt * (n.active ? 3.2 : 1.6);
      n.flash = Math.max(0, n.flash - dt * 2.2);
      n.shieldFlash = Math.max(0, n.shieldFlash - dt * 2.5);
    });

    // Update bumpers & blockers flashes
    game.bumpers.forEach((b) => { b.flash = Math.max(0, b.flash - dt * 3.0); });
    game.blockers.forEach((b) => { b.flash = Math.max(0, b.flash - dt * 3.0); });

    // Update core
    if (game.core) {
      game.core.rot += dt * (game.core.exposed ? 2.1 : 0.9);
      game.core.flash = Math.max(0, game.core.flash - dt * 2.5);
    }

    // Update moving shards
    game.shards.forEach((s) => {
      s.t += dt * s.speed;
      s.rot += dt * 2.8;
      if (s.type === 'patrol') {
        const u = 0.5 - 0.5 * Math.cos(s.t);
        s.x = lerp(s.x1, s.x2, u);
        s.y = lerp(s.y1, s.y2, u);
      } else if (s.type === 'orbit') {
        s.x = s.cx + Math.cos(s.t) * s.rx;
        s.y = s.cy + Math.sin(s.t) * s.ry;
      }
    });

    // Sub-stepped orb physics
    if (game.orb) {
      const orb = game.orb;
      orb.age += dt;
      orb.trail.push({ x: orb.x, y: orb.y, charged: orb.charged });
      if (orb.trail.length > 22) orb.trail.shift();

      const subSteps = 6;
      const subDt = dt / subSteps;

      for (let step = 0; step < subSteps; step++) {
        if (!game.orb) break;

        orb.x += orb.vx * subDt;
        orb.y += orb.vy * subDt;

        // 1. Cave outer bounds
        const pad = 20;
        if (orb.x - orb.radius < pad) {
          orb.x = pad + orb.radius;
          const res = reflectVelocity(orb.vx, orb.vy, 1, 0);
          if (res.bounced) {
            orb.vx = res.vx;
            orb.vy = res.vy;
            orb.bounces++;
            audio.playWallHit();
            spawnParticles(orb.x, orb.y, '#94a3b8', 6, 90, 0.25);
          }
        } else if (orb.x + orb.radius > CANVAS_W - pad) {
          orb.x = CANVAS_W - pad - orb.radius;
          const res = reflectVelocity(orb.vx, orb.vy, -1, 0);
          if (res.bounced) {
            orb.vx = res.vx;
            orb.vy = res.vy;
            orb.bounces++;
            audio.playWallHit();
            spawnParticles(orb.x, orb.y, '#94a3b8', 6, 90, 0.25);
          }
        }
        if (orb.y - orb.radius < pad) {
          orb.y = pad + orb.radius;
          const res = reflectVelocity(orb.vx, orb.vy, 0, 1);
          if (res.bounced) {
            orb.vx = res.vx;
            orb.vy = res.vy;
            orb.bounces++;
            audio.playWallHit();
            spawnParticles(orb.x, orb.y, '#94a3b8', 6, 90, 0.25);
          }
        }
        if (orb.y - orb.radius > CANVAS_H + 10) {
          // Dissipated out the bottom safely
          spawnParticles(orb.x, CANVAS_H - 10, '#67e8f9', 10, 100, 0.35);
          game.orb = null;
          game.orbCooldown = 0.2;
          setOrbStatus('READY', 'status-ready');
          updateLaunchButtonState();
          break;
        }

        // 2. Neon angled bumper walls (CHARGE ORB!)
        for (const b of game.bumpers) {
          const hit = collideCircleSegment(orb.x, orb.y, orb.radius, b.x1, b.y1, b.x2, b.y2, 6);
          if (hit.hit) {
            orb.x += hit.nx * hit.overlap;
            orb.y += hit.ny * hit.overlap;
            const res = reflectVelocity(orb.vx, orb.vy, hit.nx, hit.ny);
            if (res.bounced) {
              orb.vx = res.vx;
              orb.vy = res.vy;
              orb.rebounds++;
              orb.bounces++;
              orb.charged = true;
              b.flash = 1;
              setOrbStatus(`RESONANT x${orb.rebounds}`, 'status-resonant');
              audio.playBumperHit(orb.rebounds);
              spawnParticles(hit.cx, hit.cy, b.color, 14, 165, 0.42);
              spawnShockwave(hit.cx, hit.cy, b.color, 40, 0.3);
            }
          }
        }

        // 3. Dark geode blockers (no charge gained)
        for (const blk of game.blockers) {
          const hit = collideCircleSegment(orb.x, orb.y, orb.radius, blk.x1, blk.y1, blk.x2, blk.y2, 8);
          if (hit.hit) {
            orb.x += hit.nx * hit.overlap;
            orb.y += hit.ny * hit.overlap;
            const res = reflectVelocity(orb.vx, orb.vy, hit.nx, hit.ny);
            if (res.bounced) {
              orb.vx = res.vx;
              orb.vy = res.vy;
              orb.bounces++;
              blk.flash = 1;
              audio.playWallHit();
              spawnParticles(hit.cx, hit.cy, '#a855f7', 8, 110, 0.3);
            }
          }
        }

        // 4. Tilting platforms collision
        for (const p of game.platforms) {
          const seg = getPlatformEndpoints(p);
          const hit = collideCircleSegment(orb.x, orb.y, orb.radius, seg.x1, seg.y1, seg.x2, seg.y2, p.height * 0.5);
          if (hit.hit) {
            orb.x += hit.nx * hit.overlap;
            orb.y += hit.ny * hit.overlap;
            const res = reflectVelocity(orb.vx, orb.vy, hit.nx, hit.ny);
            if (res.bounced) {
              orb.vx = res.vx;
              orb.vy = res.vy;
              orb.bounces++;
              p.flash = 0.7;
              audio.playWallHit();
              spawnParticles(hit.cx, hit.cy, '#38bdf8', 9, 120, 0.32);
            }
          }
        }

        // 5. Resonant crystal shards (hazard)
        let shattered = false;
        for (const s of game.shards) {
          const dx = orb.x - s.x;
          const dy = orb.y - s.y;
          if (dx * dx + dy * dy <= (orb.radius + s.radius) * (orb.radius + s.radius)) {
            shatterOrb(orb.x, orb.y);
            shattered = true;
            break;
          }
        }
        if (shattered || !game.orb) break;

        // 6. Gyroscope nodes
        for (const n of game.nodes) {
          const dx = orb.x - n.x;
          const dy = orb.y - n.y;
          const dist = Math.hypot(dx, dy);
          const sumR = orb.radius + n.radius;
          if (dist < sumR && dist > 1e-6) {
            if (!n.active && orb.charged) {
              activateNode(n, orb);
              break;
            } else {
              // Deflect off node shield (uncharged or already active)
              const nx = dx / dist;
              const ny = dy / dist;
              orb.x = n.x + nx * sumR;
              orb.y = n.y + ny * sumR;
              const res = reflectVelocity(orb.vx, orb.vy, nx, ny);
              if (res.bounced) {
                orb.vx = res.vx;
                orb.vy = res.vy;
                orb.bounces++;
                if (!n.active && !orb.charged) {
                  n.shieldFlash = 1;
                  audio.playShieldDeflect();
                  addFloatingText(n.x, n.y - 34, 'REBOUND OFF NEON WALL FIRST!', '#fbbf24');
                } else {
                  audio.playWallHit();
                }
                spawnParticles(n.x + nx * n.radius, n.y + ny * n.radius, '#fbbf24', 10, 130, 0.32);
              }
            }
          }
        }
        if (!game.orb) break;

        // 7. Central Crystal Core (Level 5)
        if (game.core) {
          const c = game.core;
          const dx = orb.x - c.x;
          const dy = orb.y - c.y;
          const dist = Math.hypot(dx, dy);
          const sumR = orb.radius + c.radius;
          if (dist < sumR && dist > 1e-6) {
            if (c.exposed && orb.charged && !c.stabilized) {
              c.stabilized = true;
              c.flash = 1;
              game.score += 600 + Math.max(0, (orb.rebounds - 1) * 100);
              game.orb = null;
              spawnShockwave(c.x, c.y, '#fbbf24', 160, 0.8);
              spawnParticles(c.x, c.y, '#fbbf24', 45, 290, 1.0);
              completeLevel();
              break;
            } else {
              const nx = dx / dist;
              const ny = dy / dist;
              orb.x = c.x + nx * sumR;
              orb.y = c.y + ny * sumR;
              const res = reflectVelocity(orb.vx, orb.vy, nx, ny);
              if (res.bounced) {
                orb.vx = res.vx;
                orb.vy = res.vy;
                orb.bounces++;
                c.flash = 0.8;
                audio.playShieldDeflect();
                if (!c.exposed) {
                  addFloatingText(c.x, c.y - 54, 'ACTIVATE 4 OUTER NODES FIRST!', '#fbbf24');
                } else if (!orb.charged) {
                  addFloatingText(c.x, c.y - 54, 'MUST REBOUND OFF BUMPER FIRST!', '#fbbf24');
                }
                spawnParticles(c.x + nx * c.radius, c.y + ny * c.radius, '#fbbf24', 12, 150, 0.35);
              }
            }
          }
        }

        // Max bounce / age expiry
        if (game.orb && (orb.bounces >= MAX_BOUNCES || orb.age >= MAX_ORB_TIME)) {
          spawnParticles(orb.x, orb.y, '#a5b4fc', 12, 120, 0.4);
          game.orb = null;
          game.orbCooldown = 0.2;
          setOrbStatus('READY', 'status-ready');
          updateLaunchButtonState();
          break;
        }
      }
    }

    updateHUD();
  }

  function updateEffects(dt) {
    game.globalTime += dt;
    game.emitterPrecession += dt * 1.7;

    if (game.shakeTime > 0) {
      game.shakeTime = Math.max(0, game.shakeTime - dt);
      if (game.shakeTime === 0) game.shakeStrength = 0;
    }

    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.life -= dt;
      if (pt.life <= 0) game.particles.splice(i, 1);
    }

    for (let i = game.shockwaves.length - 1; i >= 0; i--) {
      const sw = game.shockwaves[i];
      sw.life -= dt;
      const progress = 1 - sw.life / sw.maxLife;
      sw.radius = 10 + (sw.maxRadius - 10) * progress;
      if (sw.life <= 0) game.shockwaves.splice(i, 1);
    }

    for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
      const ft = game.floatingTexts[i];
      ft.y -= 26 * dt;
      ft.life -= dt;
      if (ft.life <= 0) game.floatingTexts.splice(i, 1);
    }

    if (game.state === STATE.VICTORY_ANIM) {
      game.victoryAnimTimer += dt;
      if (Math.random() < 0.45 && game.core) {
        const colors = ['#22d3ee', '#fbbf24', '#f472b6', '#a855f7'];
        const c = colors[Math.floor(Math.random() * colors.length)];
        spawnParticles(
          game.core.x + (Math.random() - 0.5) * 280,
          game.core.y + (Math.random() - 0.5) * 200,
          c,
          12,
          210,
          0.9
        );
      }
      if (game.victoryAnimTimer >= 2.75) {
        finalizeWinScreen();
      }
    }
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  function drawBackground(theme) {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(0.55, theme.bgMid);
    grad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle radial geode glow
    const rad = ctx.createRadialGradient(550, 310, 40, 550, 310, 540);
    rad.addColorStop(0, 'rgba(168, 85, 247, 0.14)');
    rad.addColorStop(0.6, 'rgba(34, 211, 238, 0.06)');
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Twinkling geode dust / crystal glints
    caveStars.forEach((st) => {
      const alpha = 0.18 + 0.35 * (0.5 + 0.5 * Math.sin(game.globalTime * st.speed + st.phase));
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Decorative background crystal clusters along cave edges
    caveClusters.forEach((cl, i) => {
      const color = i % 3 === 0 ? theme.crystalA : i % 3 === 1 ? theme.crystalB : theme.crystalC;
      ctx.save();
      ctx.translate(cl.x, cl.y);
      ctx.rotate(cl.rot);
      ctx.scale(cl.scale, cl.scale);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(18, -10);
      ctx.lineTo(12, 34);
      ctx.lineTo(-14, 34);
      ctx.lineTo(-20, -12);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(16, -28);
      ctx.lineTo(34, 4);
      ctx.lineTo(24, 34);
      ctx.lineTo(10, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Inner cave boundary border
    ctx.save();
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.24)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, CANVAS_W - 40, CANVAS_H - 40);
    ctx.restore();
  }

  function drawTethers() {
    game.platforms.forEach((p) => {
      p.nodeIds.forEach((id) => {
        const n = game.nodes.find((node) => node.id === id);
        if (!n) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = n.active ? 'rgba(52, 211, 153, 0.72)' : 'rgba(148, 163, 184, 0.26)';
        ctx.lineWidth = n.active ? 3 : 1.8;
        ctx.setLineDash(n.active ? [] : [7, 7]);
        ctx.lineDashOffset = -game.globalTime * 28;
        ctx.stroke();
        ctx.restore();
      });
    });
  }

  function drawBumpers() {
    game.bumpers.forEach((b) => {
      ctx.save();
      const glow = 12 + b.flash * 22;
      ctx.lineCap = 'round';
      ctx.shadowColor = b.color;
      ctx.shadowBlur = glow;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 11 + b.flash * 4;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawBlockers() {
    game.blockers.forEach((blk) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = blk.flash > 0 ? '#a855f7' : '#312e81';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(blk.x1, blk.y1);
      ctx.lineTo(blk.x2, blk.y2);
      ctx.stroke();

      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(blk.x1, blk.y1);
      ctx.lineTo(blk.x2, blk.y2);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawPlatforms() {
    game.platforms.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tilt);

      const hw = p.width * 0.5;
      const hh = p.height * 0.5;
      const col = p.locked ? '#34d399' : p.stability < 35 ? '#fb7185' : '#38bdf8';

      ctx.shadowColor = col;
      ctx.shadowBlur = p.locked ? 18 : 10 + p.flash * 14;
      ctx.fillStyle = p.locked ? '#064e3b' : '#1e1b4b';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.roundRect(-hw, -hh, p.width, p.height, 8);
      ctx.fill();
      ctx.stroke();

      // Stability fill bar inside platform
      ctx.shadowBlur = 0;
      const fillW = Math.max(0, (p.width - 12) * (p.stability / 100));
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(-hw + 6, -3, fillW, 6);
      ctx.restore();

      // Platform stability readout label
      ctx.save();
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.locked ? '#6ee7b7' : '#e2e8f0';
      ctx.fillText(
        p.locked ? 'LOCKED 100%' : `${Math.round(p.stability)}%`,
        p.x,
        p.y - 18
      );
      ctx.restore();
    });
  }

  function drawNodes() {
    game.nodes.forEach((n) => {
      ctx.save();
      ctx.translate(n.x, n.y);

      const activeColor = n.active ? '#34d399' : n.color;
      const wobble = 0.65 + 0.14 * Math.sin(n.precessPhase);

      // Shield flash when hit directly without rebound
      if (n.shieldFlash > 0) {
        ctx.strokeStyle = `rgba(251, 191, 36, ${n.shieldFlash})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, n.radius + 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Outer gyro ring
      ctx.save();
      ctx.rotate(n.rotA);
      ctx.scale(1, wobble);
      ctx.shadowColor = activeColor;
      ctx.shadowBlur = n.active ? 20 : 12 + n.flash * 14;
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Inner counter-rotating precession ring
      ctx.save();
      ctx.rotate(n.rotB);
      ctx.scale(wobble, 1);
      ctx.strokeStyle = n.active ? '#a7f3d0' : '#f0abfc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, n.radius * 0.66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Core crystal diamond
      ctx.fillStyle = n.active ? '#34d399' : '#1e293b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    });
  }

  function drawCore() {
    if (!game.core) return;
    const c = game.core;
    ctx.save();
    ctx.translate(c.x, c.y);

    const col = c.stabilized ? '#34d399' : c.exposed ? '#fbbf24' : '#f472b6';
    ctx.shadowColor = col;
    ctx.shadowBlur = c.exposed ? 26 : 16;

    // Outer rotating rings
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.rotate(c.rot * (i === 0 ? 1 : -1.4));
      ctx.scale(1, i === 0 ? 0.72 : 1);
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, c.radius + 6 - i * 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Faceted crystal core polygon
    ctx.save();
    ctx.rotate(c.rot * 0.5);
    ctx.fillStyle = c.stabilized ? 'rgba(52, 211, 153, 0.4)' : c.exposed ? 'rgba(251, 191, 36, 0.35)' : 'rgba(168, 85, 247, 0.35)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6;
      const r = c.radius * 0.58;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.font = '700 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = col;
    ctx.fillText(
      c.stabilized ? 'CORE HARMONIZED' : c.exposed ? 'CORE EXPOSED' : 'SHIELDED CORE',
      0,
      c.radius + 22
    );

    ctx.restore();
  }

  function drawShards() {
    game.shards.forEach((s) => {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 16;

      // Transparent glowing crimson/pink crystal shard
      ctx.fillStyle = 'rgba(244, 63, 94, 0.34)';
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 2.2;
      const r = s.radius;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.15);
      ctx.lineTo(r * 0.78, 0);
      ctx.lineTo(0, r * 1.15);
      ctx.lineTo(-r * 0.78, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crystal facet line
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.75);
      ctx.lineTo(0, r * 0.75);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawEmitter() {
    const ang = getAimRadians();
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);

    // Short initial aim sightline (up to first surface hit, no full rebound cheat)
    if (game.state === STATE.PLAYING && !game.orb) {
      let bestDist = 175;
      const raySegments = [
        ...game.bumpers,
        ...game.blockers
      ];
      for (const seg of raySegments) {
        // Ray-segment intersection for crisp sight stop
        const rx = dx;
        const ry = dy;
        const sx = seg.x2 - seg.x1;
        const sy = seg.y2 - seg.y1;
        const denom = rx * sy - ry * sx;
        if (Math.abs(denom) > 1e-5) {
          const qpx = seg.x1 - EMITTER_X;
          const qpy = seg.y1 - EMITTER_Y;
          const t = (qpx * sy - qpy * sx) / denom;
          const u = (qpx * ry - qpy * rx) / denom;
          if (t > 24 && t < bestDist && u >= 0 && u <= 1) {
            bestDist = t;
          }
        }
      }

      ctx.save();
      ctx.setLineDash([6, 7]);
      ctx.lineDashOffset = -game.globalTime * 40;
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.58)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(EMITTER_X + dx * 28, EMITTER_Y + dy * 28);
      ctx.lineTo(EMITTER_X + dx * bestDist, EMITTER_Y + dy * bestDist);
      ctx.stroke();
      ctx.restore();
    }

    // Gyroscope launcher assembly
    ctx.save();
    ctx.translate(EMITTER_X, EMITTER_Y);

    // Outer precession ring
    ctx.save();
    ctx.rotate(game.emitterPrecession);
    ctx.scale(1, 0.62);
    ctx.strokeStyle = '#a855f7';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Directional barrel
    ctx.save();
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#22d3ee';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(13, 6);
    ctx.lineTo(-13, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Ready orb glow in center
    if (!game.orb && game.orbCooldown <= 0) {
      ctx.fillStyle = '#67e8f9';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawOrb() {
    if (!game.orb) return;
    const orb = game.orb;

    // Trail
    for (let i = 0; i < orb.trail.length; i++) {
      const t = orb.trail[i];
      const frac = (i + 1) / orb.trail.length;
      ctx.fillStyle = t.charged
        ? `rgba(232, 121, 249, ${(frac * 0.45).toFixed(3)})`
        : `rgba(251, 191, 36, ${(frac * 0.35).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, orb.radius * frac * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    const col = orb.charged ? '#e879f9' : '#fbbf24';
    ctx.shadowColor = col;
    ctx.shadowBlur = orb.charged ? 22 : 14;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.radius + (orb.charged ? 3 : 1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawEffects() {
    // Shockwaves
    game.shockwaves.forEach((sw) => {
      const alpha = clamp(sw.life / sw.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Particles
    game.particles.forEach((pt) => {
      const alpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Floating feedback labels
    game.floatingTexts.forEach((ft) => {
      const alpha = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 6;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });

    // Jolt warning banner
    if (game.state === STATE.PLAYING && game.joltWarned) {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(game.globalTime * 10));
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.font = '800 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fb7185';
      ctx.fillText('⚠ SEISMIC JOLT INCOMING', 550, 40);
      ctx.restore();
    }

    // Level 1 Tutorial Callout
    if (game.state === STATE.PLAYING && game.currentLevelIndex === 0) {
      ctx.save();
      ctx.font = '600 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.fillText(
        'TUTORIAL: Aim at a glowing Neon Bumper Wall (← / → or Drag), then press SPACE or LAUNCH to rebound into both Gyroscope Nodes.',
        550,
        595
      );
      ctx.restore();
    }

    // Final Victory Prism Rays (Level 5 completion)
    if (game.state === STATE.VICTORY_ANIM && game.core) {
      const p = clamp(game.victoryAnimTimer / 2.75, 0, 1);
      ctx.save();
      ctx.translate(game.core.x, game.core.y);
      game.victoryRays.forEach((ray) => {
        const a = ray.angle + game.victoryAnimTimer * ray.speed;
        ctx.fillStyle = `rgba(103, 232, 249, ${(0.28 * (1 - p * 0.4)).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - ray.width) * 900, Math.sin(a - ray.width) * 900);
        ctx.lineTo(Math.cos(a + ray.width) * 900, Math.sin(a + ray.width) * 900);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }
  }

  function render() {
    const def = LEVELS[game.currentLevelIndex] || LEVELS[0];
    ctx.save();
    if (game.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * game.shakeStrength * 2;
      const sy = (Math.random() - 0.5) * game.shakeStrength * 2;
      ctx.translate(sx, sy);
    }

    drawBackground(def.theme);

    if (
      game.state === STATE.PLAYING ||
      game.state === STATE.PAUSED ||
      game.state === STATE.VICTORY_ANIM ||
      game.state === STATE.WIN ||
      game.state === STATE.GAMEOVER
    ) {
      drawTethers();
      drawBlockers();
      drawBumpers();
      drawPlatforms();
      drawNodes();
      drawCore();
      drawShards();
      drawEmitter();
      drawOrb();
      drawEffects();
    }

    ctx.restore();
  }

  // =========================================================================
  // MAIN LOOP
  // =========================================================================
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (game.state === STATE.PLAYING) {
      updatePlaying(dt);
    }
    updateEffects(dt);
    render();

    window.requestAnimationFrame(loop);
  }

  // =========================================================================
  // INPUT HANDLERS (KEYBOARD + MOUSE DRAG + BUTTONS)
  // =========================================================================
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') {
      keys.left = true;
      if (game.state === STATE.PLAYING) e.preventDefault();
    } else if (e.code === 'ArrowRight') {
      keys.right = true;
      if (game.state === STATE.PLAYING) e.preventDefault();
    } else if (e.code === 'Space') {
      if (game.state === STATE.PLAYING) {
        e.preventDefault();
        launchOrb();
      }
    } else if (e.code === 'KeyR') {
      if (
        game.state === STATE.PLAYING ||
        game.state === STATE.PAUSED ||
        game.state === STATE.GAMEOVER ||
        game.state === STATE.WIN
      ) {
        e.preventDefault();
        loadLevel(game.currentLevelIndex);
      }
    } else if (e.code === 'Escape') {
      if (game.state === STATE.PLAYING) {
        setState(STATE.PAUSED);
      } else if (game.state === STATE.PAUSED) {
        setState(STATE.PLAYING);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.left = false;
    if (e.code === 'ArrowRight') keys.right = false;
  });

  // Canvas Click & Drag to Aim Gyroscope
  let draggingCanvas = false;
  function aimFromCanvasPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;
    const dx = x - EMITTER_X;
    const dy = Math.min(-25, y - EMITTER_Y);
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    setAimDeg(deg);
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (game.state !== STATE.PLAYING) return;
    draggingCanvas = true;
    canvas.setPointerCapture(e.pointerId);
    aimFromCanvasPointer(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!draggingCanvas || game.state !== STATE.PLAYING) return;
    aimFromCanvasPointer(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointerup', () => {
    draggingCanvas = false;
  });
  canvas.addEventListener('pointercancel', () => {
    draggingCanvas = false;
  });

  // Gyro Dial Dragging
  let draggingDial = false;
  function aimFromDialPointer(clientX) {
    const rect = dialEl.getBoundingClientRect();
    const frac = clamp((clientX - rect.left) / rect.width, 0, 1);
    setAimDeg(MIN_AIM_DEG + frac * (MAX_AIM_DEG - MIN_AIM_DEG));
  }

  dialEl.addEventListener('pointerdown', (e) => {
    draggingDial = true;
    dialEl.setPointerCapture(e.pointerId);
    aimFromDialPointer(e.clientX);
  });

  dialEl.addEventListener('pointermove', (e) => {
    if (!draggingDial) return;
    aimFromDialPointer(e.clientX);
  });

  dialEl.addEventListener('pointerup', () => { draggingDial = false; });
  dialEl.addEventListener('pointercancel', () => { draggingDial = false; });

  document.getElementById('btn-nudge-left').addEventListener('click', () => setAimDeg(game.aimDeg - 4));
  document.getElementById('btn-nudge-right').addEventListener('click', () => setAimDeg(game.aimDeg + 4));
  btnLaunch.addEventListener('click', launchOrb);

  // Menu & Modal Buttons
  document.getElementById('btn-play').addEventListener('click', () => {
    const idx = clamp(saveData.unlockedLevel - 1, 0, LEVELS.length - 1);
    loadLevel(idx);
  });
  document.getElementById('btn-levels').addEventListener('click', () => setState(STATE.LEVEL_SELECT));
  document.getElementById('btn-howto').addEventListener('click', () => setState(STATE.HOW_TO));
  document.getElementById('btn-sound-menu').addEventListener('click', toggleSound);

  document.getElementById('btn-levels-back').addEventListener('click', () => setState(STATE.MENU));
  document.getElementById('btn-howto-back').addEventListener('click', () => setState(STATE.MENU));

  document.getElementById('hud-sound-btn').addEventListener('click', toggleSound);
  document.getElementById('hud-restart-btn').addEventListener('click', () => loadLevel(game.currentLevelIndex));
  document.getElementById('hud-pause-btn').addEventListener('click', () => {
    if (game.state === STATE.PLAYING) setState(STATE.PAUSED);
    else if (game.state === STATE.PAUSED) setState(STATE.PLAYING);
  });

  document.getElementById('btn-resume').addEventListener('click', () => setState(STATE.PLAYING));
  document.getElementById('btn-pause-restart').addEventListener('click', () => loadLevel(game.currentLevelIndex));
  document.getElementById('btn-pause-sound').addEventListener('click', toggleSound);
  document.getElementById('btn-pause-levels').addEventListener('click', () => setState(STATE.LEVEL_SELECT));
  document.getElementById('btn-pause-menu').addEventListener('click', () => setState(STATE.MENU));

  document.getElementById('btn-next-level').addEventListener('click', () => {
    if (game.currentLevelIndex < LEVELS.length - 1) {
      loadLevel(game.currentLevelIndex + 1);
    } else {
      loadLevel(0);
    }
  });
  document.getElementById('btn-win-replay').addEventListener('click', () => loadLevel(game.currentLevelIndex));
  document.getElementById('btn-win-menu').addEventListener('click', () => setState(STATE.MENU));

  document.getElementById('btn-retry').addEventListener('click', () => loadLevel(game.currentLevelIndex));
  document.getElementById('btn-gameover-levels').addEventListener('click', () => setState(STATE.LEVEL_SELECT));
  document.getElementById('btn-gameover-menu').addEventListener('click', () => setState(STATE.MENU));

  // Expose debug hook for automated level geometry verification if needed
  window.__QFG_DEBUG__ = { LEVELS, game, loadLevel, setAimDeg, launchOrb };

  // Boot
  setState(STATE.MENU);
  updateAimUI();
  window.requestAnimationFrame(loop);
})();
