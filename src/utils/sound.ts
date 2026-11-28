// Enhanced Web Audio Synthesizer & Procedural Ambient Fantasy Soundtrack
import { GameSettings, DEFAULT_SETTINGS } from '../types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;
  public musicMuted: boolean = false;

  // Persistent settings
  private settings: GameSettings = { ...DEFAULT_SETTINGS };

  // Gain nodes for layered volume control
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  // Soundtrack state
  private musicInterval: NodeJS.Timeout | null = null;
  private currentBattleState: 'calm' | 'battle' | 'boss' = 'calm';
  private chordIndex: number = 0;
  private melodyOscillators: OscillatorNode[] = [];

  constructor() {}

  public loadSettings(): GameSettings {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('citadelle_runique_settings_v1');
        if (saved) {
          this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
        }
      } catch {}
    }
    return this.settings;
  }

  public getSettings(): GameSettings {
    return this.settings;
  }

  public updateSettings(next: GameSettings) {
    this.settings = next;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('citadelle_runique_settings_v1', JSON.stringify(next));
      } catch {}
    }
    this.applyVolumes();
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        // Build gain chain: source -> sfx/music gain -> master gain -> destination
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.applyVolumes();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private applyVolumes() {
    if (!this.ctx) return;
    const master = (this.muted ? 0 : this.settings.masterVolume / 100);
    const music = this.settings.musicVolume / 100;
    const sfx = this.settings.sfxVolume / 100;
    const t = this.ctx.currentTime;
    try {
      this.masterGain?.gain.setTargetAtTime(master, t, 0.02);
      this.musicGain?.gain.setTargetAtTime(music, t, 0.02);
      this.sfxGain?.gain.setTargetAtTime(sfx, t, 0.02);
    } catch {}
  }

  public toggleSoundMute(): boolean {
    this.muted = !this.muted;
    this.applyVolumes();
    return this.muted;
  }

  public toggleMusicMute(): boolean {
    this.musicMuted = !this.musicMuted;
    if (this.musicMuted) {
      this.stopMusic();
    } else {
      this.startMusic(this.currentBattleState);
    }
    return this.musicMuted;
  }

  public setBattleState(state: 'calm' | 'battle' | 'boss') {
    this.currentBattleState = state;
    if (!this.musicMuted) {
      this.startMusic(state);
    }
  }

  // --- PROCEDURAL EPIC FANTASY SOUNDTRACK ---
  public startMusic(state: 'calm' | 'battle' | 'boss') {
    this.stopMusic();
    if (this.musicMuted) return;
    this.init();
    if (!this.ctx) return;

    this.currentBattleState = state;
    this.chordIndex = 0;

    const progressions = {
      calm: [
        [220.00, 261.63, 329.63, 440.00],
        [174.61, 220.00, 261.63, 349.23],
        [146.83, 174.61, 220.00, 293.66],
        [164.81, 220.00, 246.94, 329.63]
      ],
      battle: [
        [110.00, 164.81, 220.00, 329.63],
        [87.31, 130.81, 174.61, 261.63],
        [130.81, 196.00, 261.63, 392.00],
        [164.81, 207.65, 246.94, 329.63]
      ],
      boss: [
        [82.41, 123.47, 164.81, 246.94],
        [98.00, 146.83, 196.00, 293.66],
        [110.00, 164.81, 220.00, 329.63],
        [73.42, 110.00, 146.83, 220.00]
      ]
    };

    const bpm = state === 'calm' ? 60 : state === 'battle' ? 110 : 130;
    const beatDuration = 60 / bpm;

    this.musicInterval = setInterval(() => {
      if (this.musicMuted || !this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const chords = progressions[this.currentBattleState];
      const currentChord = chords[this.chordIndex % chords.length];
      this.chordIndex++;

      // 1. Deep atmospheric pad chord
      currentChord.forEach((freq, idx) => {
        try {
          const padOsc = this.ctx!.createOscillator();
          const padGain = this.ctx!.createGain();
          const filter = this.ctx!.createBiquadFilter();

          padOsc.type = state === 'calm' ? 'sine' : 'sawtooth';
          padOsc.frequency.setValueAtTime(freq * (idx === 0 ? 0.5 : 1), now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(state === 'calm' ? 600 : 1200, now);

          const maxGain = state === 'calm' ? 0.035 : 0.055;
          padGain.gain.setValueAtTime(0.0001, now);
          padGain.gain.linearRampToValueAtTime(maxGain, now + beatDuration * 1.5);
          padGain.gain.exponentialRampToValueAtTime(0.0001, now + beatDuration * 4);

          padOsc.connect(filter);
          filter.connect(padGain);
          padGain.connect(this.musicGain!);

          padOsc.start(now);
          padOsc.stop(now + beatDuration * 4);
        } catch {}
      });

      // 2. Rhythmic percussion in battle/boss
      if (state !== 'calm') {
        for (let step = 0; step < 4; step++) {
          const stepTime = now + step * beatDuration;
          try {
            if (step === 0 || step === 2) {
              const kickOsc = this.ctx!.createOscillator();
              const kickGain = this.ctx!.createGain();
              kickOsc.type = 'triangle';
              kickOsc.frequency.setValueAtTime(120, stepTime);
              kickOsc.frequency.exponentialRampToValueAtTime(30, stepTime + 0.2);

              kickGain.gain.setValueAtTime(0.14, stepTime);
              kickGain.gain.exponentialRampToValueAtTime(0.001, stepTime + 0.25);

              kickOsc.connect(kickGain);
              kickGain.connect(this.musicGain!);
              kickOsc.start(stepTime);
              kickOsc.stop(stepTime + 0.25);
            }

            const sparkBuffer = this.ctx!.createBuffer(1, this.ctx!.sampleRate * 0.05, this.ctx!.sampleRate);
            const data = sparkBuffer.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

            const noiseSource = this.ctx!.createBufferSource();
            noiseSource.buffer = sparkBuffer;
            const noiseFilter = this.ctx!.createBiquadFilter();
            noiseFilter.type = 'highpass';
            noiseFilter.frequency.setValueAtTime(5000, stepTime);
            const noiseGain = this.ctx!.createGain();
            noiseGain.gain.setValueAtTime(state === 'boss' ? 0.045 : 0.022, stepTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, stepTime + 0.05);

            noiseSource.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(this.musicGain!);
            noiseSource.start(stepTime);
          } catch {}
        }
      }

      // 3. Shimmering arpeggio melody
      const arpeggioNotes = currentChord;
      for (let i = 0; i < 4; i++) {
        const arpTime = now + (i * beatDuration) / 2;
        const noteFreq = arpeggioNotes[(i * 2 + this.chordIndex) % arpeggioNotes.length] * 2;
        try {
          const arpOsc = this.ctx!.createOscillator();
          const arpGain = this.ctx!.createGain();
          arpOsc.type = 'triangle';
          arpOsc.frequency.setValueAtTime(noteFreq, arpTime);

          arpGain.gain.setValueAtTime(0.022, arpTime);
          arpGain.gain.exponentialRampToValueAtTime(0.001, arpTime + 0.3);

          arpOsc.connect(arpGain);
          arpGain.connect(this.musicGain!);
          arpOsc.start(arpTime);
          arpOsc.stop(arpTime + 0.3);
        } catch {}
      }
    }, beatDuration * 4 * 1000);
  }

  public stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.melodyOscillators.forEach(o => { try { o.stop(); } catch {} });
    this.melodyOscillators = [];
  }

  // --- SYNTHESIZED SOUND FX ---
  private playTone(freq: number, type: OscillatorType, duration: number, gainValue: number, detune = 0) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (detune) osc.detune.setValueAtTime(detune, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainValue, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {}
  }

  private playNoise(duration: number, gainValue: number, isLowPass = false, freq = 800) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;

      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainValue, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      if (isLowPass) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(freq, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + duration);
        whiteNoise.connect(filter);
        filter.connect(gain);
      } else {
        whiteNoise.connect(gain);
      }

      gain.connect(this.sfxGain);
      whiteNoise.start();
    } catch {}
  }

  // Tactical UX Sounds
  public playClick() {
    this.playTone(700, 'sine', 0.05, 0.1);
  }

  public playHover() {
    this.playTone(900, 'sine', 0.03, 0.04);
  }

  public playSelectLevel() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.05);
        g.gain.setValueAtTime(0.12, now + i * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.4);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.4);
      });
    } catch {}
  }

  public playBuild() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(550, now + 0.18);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start();
      osc.stop(now + 0.35);
    } catch {}
  }

  public playUpgrade() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.18, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.35);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.35);
      });
    } catch {}
  }

  public playSell() {
    this.playNoise(0.2, 0.15, true, 400);
    this.playTone(300, 'square', 0.12, 0.12);
  }

  // Combat Projectiles
  public playShootFire() {
    this.playNoise(0.25, 0.22, true, 700);
  }

  public playShootIce() {
    this.playTone(1400, 'triangle', 0.12, 0.15);
  }

  public playShootLightning() {
    this.playTone(450, 'sawtooth', 0.08, 0.15);
    this.playNoise(0.08, 0.18);
  }

  public playShootEarth() {
    this.playTone(140, 'square', 0.2, 0.22);
    this.playNoise(0.2, 0.15, true, 300);
  }

  // Impacts & Magic Spells
  public playExplosion() {
    this.playNoise(0.45, 0.4, true, 450);
    this.playTone(100, 'sawtooth', 0.35, 0.3);
  }

  public playEnemyHit() {
    this.playTone(380, 'triangle', 0.04, 0.06);
  }

  public playEnemyDie() {
    this.playNoise(0.15, 0.14, true, 1000);
    this.playTone(850, 'sine', 0.08, 0.1);
  }

  public playCastleHit() {
    this.playNoise(0.55, 0.45, true, 180);
    this.playTone(70, 'sawtooth', 0.4, 0.45);
  }

  public playMeteor() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.9);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start();
      osc.stop(now + 1.3);
      this.playNoise(1.2, 0.6, true, 400);
    } catch {}
  }

  public playBlizzard() {
    this.playNoise(1.8, 0.3, true, 1400);
  }

  public playRepair() {
    this.playUpgrade();
  }

  public playWaveStart() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime;
      [293.66, 440, 587.33].forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.25);
        gain.gain.setValueAtTime(0.25, now + i * 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.25 + 0.6);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(now + i * 0.25);
        osc.stop(now + i * 0.25 + 0.6);
      });
    } catch {}
  }

  public playVictory() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.3, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.9);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.9);
      });
    } catch {}
  }

  public playDefeat() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime;
      const notes = [392.00, 369.99, 349.23, 329.63, 261.63];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.35);
        gain.gain.setValueAtTime(0.35, now + idx * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.35 + 0.8);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        osc.start(now + idx * 0.35);
        osc.stop(now + idx * 0.35 + 0.8);
      });
    } catch {}
  }
}

export const soundEngine = new SoundEngine();
