/**
 * Procedural Web Audio API Engine for Obsidian Planimeter.
 * Generates ambient volcanic quarry music and game sound effects
 * with independent Master, Music, and SFX gain nodes.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.volumes = {
      master: 0.75,
      music: 0.55,
      sfx: 0.80,
    };
    this.muted = false;

    this.musicTimer = null;
    this.stepIndex = 0;
    this.isMusicPlaying = false;

    this._loadSettings();
  }

  _loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem("obsidian_audio_v1"));
      if (saved) {
        this.volumes.master = saved.master ?? this.volumes.master;
        this.volumes.music = saved.music ?? this.volumes.music;
        this.volumes.sfx = saved.sfx ?? this.volumes.sfx;
        this.muted = Boolean(saved.muted);
      }
    } catch {
      // Ignore storage errors
    }
  }

  _saveSettings() {
    try {
      localStorage.setItem(
        "obsidian_audio_v1",
        JSON.stringify({ ...this.volumes, muted: this.muted })
      );
    } catch {
      // Ignore storage errors
    }
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this._applyVolumes();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  _applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const effectiveMaster = this.muted ? 0 : this.volumes.master;
    this.masterGain.gain.setTargetAtTime(effectiveMaster, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.volumes.music, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(this.volumes.sfx, now, 0.02);
  }

  setVolume(channel, value01) {
    this.volumes[channel] = Math.max(0, Math.min(1, value01));
    if (channel === "master" && this.volumes.master > 0 && this.muted) {
      this.muted = false;
    }
    this._applyVolumes();
    this._saveSettings();
  }

  toggleMute() {
    this.muted = !this.muted;
    this._applyVolumes();
    this._saveSettings();
    return this.muted;
  }

  startMusic() {
    this.init();
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;

    // Intense fantasy quarry synthwave + orchestral chime sequence (D minor / Phrygian)
    const bassNotes = [73.42, 73.42, 87.31, 65.41, 73.42, 98.0, 82.41, 65.41];
    const crystalNotes = [440.0, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25];
    const stepMs = 180;

    const tick = () => {
      if (!this.isMusicPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const step = this.stepIndex % 16;

      // Deep resonant cavern bass
      if (step % 4 === 0) {
        const bassFreq = bassNotes[(step / 4) % bassNotes.length];
        this._playTone(bassFreq, now, 0.85, "sawtooth", 0.14, this.musicGain, 240);
      }

      // Crystalline shimmer
      if (step % 2 === 0) {
        const chimeFreq = crystalNotes[(step / 2) % crystalNotes.length];
        this._playTone(chimeFreq, now, 0.35, "sine", 0.06, this.musicGain, 2200);
      }

      // Warm volcanic drone pad every 8 steps
      if (step % 8 === 0) {
        this._playTone(146.83, now, 1.8, "triangle", 0.07, this.musicGain, 520);
      }

      this.stepIndex++;
      this.musicTimer = setTimeout(tick, stepMs);
    };

    tick();
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playTone(freq, startTime, duration, type, peakGain, destNode, filterFreq = 2000) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(destNode);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playCollect(combo = 1) {
    this.init();
    const now = this.ctx.currentTime;
    const base = 520 + Math.min(combo, 12) * 35;
    this._playTone(base, now, 0.09, "sine", 0.22, this.sfxGain, 3200);
    this._playTone(base * 1.5, now + 0.04, 0.12, "triangle", 0.16, this.sfxGain, 4000);
  }

  playDash() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.16);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playHit() {
    this.init();
    const now = this.ctx.currentTime;
    this._playTone(130, now, 0.22, "sawtooth", 0.32, this.sfxGain, 600);
    this._playTone(75, now + 0.03, 0.28, "square", 0.25, this.sfxGain, 400);
  }

  playGameOver() {
    this.init();
    const now = this.ctx.currentTime;
    [330, 261.63, 196, 130.81].forEach((freq, idx) => {
      this._playTone(freq, now + idx * 0.13, 0.26, "sawtooth", 0.22, this.sfxGain, 900);
    });
  }

  playClick() {
    this.init();
    const now = this.ctx.currentTime;
    this._playTone(680, now, 0.05, "sine", 0.12, this.sfxGain, 2600);
  }

  playWheelTick(speedRatio = 0.5) {
    this.init();
    const now = this.ctx.currentTime;
    const freq = 950 + Math.min(1, speedRatio) * 650;
    this._playTone(freq, now, 0.025, "triangle", 0.06, this.sfxGain, 3400);
  }

  playArmLatch() {
    this.init();
    const now = this.ctx.currentTime;
    this._playTone(220, now, 0.06, "square", 0.08, this.sfxGain, 700);
  }

  playWindGust() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 1.4);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(260, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 1.45);
  }

  playGlassShatter() {
    this.init();
    const now = this.ctx.currentTime;
    [1850, 2400, 3100, 1420, 2750].forEach((freq, i) => {
      this._playTone(freq, now + i * 0.025, 0.09, "sine", 0.14, this.sfxGain, 4500);
    });
  }

  playVictoryFanfare() {
    this.init();
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this._playTone(freq, now + i * 0.11, 0.35, "triangle", 0.2, this.musicGain, 3200);
    });
  }
}

window.soundEngine = new SoundEngine();
