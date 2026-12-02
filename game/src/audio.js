// Tiny WebAudio synth: every sound is an oscillator, no audio files needed.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  tone(frequency, duration, type, volume, slideTo) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  catchChime(multiplier) {
    const base = 520 + multiplier * 60;
    this.tone(base, 0.12, 'sine', 0.16);
    this.tone(base * 1.5, 0.16, 'sine', 0.12);
  }

  wispChime() {
    this.tone(880, 0.2, 'triangle', 0.14, 1320);
  }

  heartChime() {
    this.tone(660, 0.14, 'sine', 0.15);
    setTimeout(() => this.tone(990, 0.2, 'sine', 0.15), 90);
  }

  hurtThud() {
    this.tone(160, 0.25, 'sawtooth', 0.2, 70);
  }

  waveHorn() {
    this.tone(392, 0.18, 'triangle', 0.15);
    setTimeout(() => this.tone(523, 0.26, 'triangle', 0.15), 140);
  }

  gameOverDirge() {
    this.tone(330, 0.35, 'triangle', 0.16, 220);
    setTimeout(() => this.tone(247, 0.5, 'triangle', 0.16, 165), 300);
  }
}
