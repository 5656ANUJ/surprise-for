'use client';

interface MelodyNote {
  freq: number;
  beats: number;
}

// "Happy Birthday" in F major, warm music-box register
const HAPPY_BIRTHDAY_MELODY: MelodyNote[] = [
  // Happy birthday to you
  { freq: 523.25, beats: 0.75 }, // C5
  { freq: 523.25, beats: 0.25 }, // C5
  { freq: 587.33, beats: 1.0 },  // D5
  { freq: 523.25, beats: 1.0 },  // C5
  { freq: 698.46, beats: 1.0 },  // F5
  { freq: 659.25, beats: 2.0 },  // E5

  // Happy birthday to you
  { freq: 523.25, beats: 0.75 }, // C5
  { freq: 523.25, beats: 0.25 }, // C5
  { freq: 587.33, beats: 1.0 },  // D5
  { freq: 523.25, beats: 1.0 },  // C5
  { freq: 783.99, beats: 1.0 },  // G5
  { freq: 698.46, beats: 2.0 },  // F5

  // Happy birthday dear Pratiksha
  { freq: 523.25, beats: 0.75 }, // C5
  { freq: 523.25, beats: 0.25 }, // C5
  { freq: 1046.5, beats: 1.0 },  // C6
  { freq: 880.0, beats: 1.0 },   // A5
  { freq: 698.46, beats: 1.0 },  // F5
  { freq: 659.25, beats: 1.0 },  // E5
  { freq: 587.33, beats: 1.75 }, // D5

  // Happy birthday to you
  { freq: 932.33, beats: 0.75 }, // Bb5
  { freq: 932.33, beats: 0.25 }, // Bb5
  { freq: 880.0, beats: 1.0 },   // A5
  { freq: 698.46, beats: 1.0 },  // F5
  { freq: 783.99, beats: 1.0 },  // G5
  { freq: 698.46, beats: 2.5 },  // F5
];

class BirthdaySoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private noteIndex = 0;
  private isPlayingMusic = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playMusicBoxTone(freq: number, durationSec: number, volume = 0.085) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Primary music-box tine (pure sine)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.35, durationSec * 1.35));

    // Delicate bell overtone
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(volume * 0.22, now + 0.008);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);

    overtone.connect(overtoneGain);
    overtoneGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.45, durationSec * 1.45));
    overtone.stop(now + 0.35);
  }

  private scheduleNextNote = () => {
    if (!this.isPlayingMusic) return;

    const note = HAPPY_BIRTHDAY_MELODY[this.noteIndex];
    const beatMs = 460;
    const durationMs = note.beats * beatMs;

    this.playMusicBoxTone(note.freq, durationMs / 1000, 0.075);

    this.noteIndex = (this.noteIndex + 1) % HAPPY_BIRTHDAY_MELODY.length;
    const pauseAfterVerse = this.noteIndex === 0 ? 1500 : 0;

    this.musicTimer = window.setTimeout(this.scheduleNextNote, durationMs + pauseAfterVerse);
  };

  public startMusic() {
    this.ensureContext();
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.noteIndex = 0;
    this.scheduleNextNote();
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public getMusicState(): boolean {
    return this.isPlayingMusic;
  }

  public playUnlockSparkle() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playMusicBoxTone(freq, 0.45, 0.065);
      }, idx * 75);
    });
  }

  public playPop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.11);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playChime(pitch = 880) {
    this.playMusicBoxTone(pitch, 0.42, 0.055);
  }

  public playKeypadTap() {
    this.playMusicBoxTone(740, 0.12, 0.035);
  }

  public playErrorShake() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [220, 185].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      gain.gain.setValueAtTime(0.06, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.14);
    });
  }

  public playCatchGood(isBonus = false) {
    if (isBonus) {
      this.playMusicBoxTone(880, 0.25, 0.065);
      window.setTimeout(() => this.playMusicBoxTone(1174.66, 0.35, 0.07), 70);
    } else {
      this.playMusicBoxTone(783.99, 0.25, 0.055);
    }
  }

  public playCatchBad() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.16);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playWheelTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playBlowOut() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Gentle filtered puff of air
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    this.playMusicBoxTone(659.25, 0.3, 0.045);
  }

  public playCelebrationFanfare() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, i) => {
      window.setTimeout(() => this.playMusicBoxTone(freq, 0.65, 0.07), i * 85);
    });
  }
}

export const soundEngine = new BirthdaySoundEngine();
