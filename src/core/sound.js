/**
 * 浪漫餐厅手感级 WebAudio 合成音效引擎（零外链音频依赖，点击即解锁）
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
    } catch {}
  }

  setMuted(m) {
    this.muted = !!m;
  }

  _tone(freq, dur = 0.11, type = 'sine', vol = 0.14, delay = 0, endFreq = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  tap() {
    this._tone(520, 0.06, 'triangle', 0.11, 0, 680);
  }

  spawn() {
    this._tone(440, 0.08, 'sine', 0.12, 0, 660);
    this._tone(784, 0.07, 'triangle', 0.08, 0.04, 920);
  }

  merge(level = 2) {
    const base = 360 + Math.min(level, 12) * 38;
    this._tone(base, 0.11, 'sine', 0.15, 0, base * 1.18);
    this._tone(base * 1.25, 0.13, 'triangle', 0.12, 0.055, base * 1.5);
    if (level >= 5) {
      this._tone(base * 1.5, 0.18, 'sine', 0.11, 0.11, base * 2.0);
    }
  }

  coin() {
    this._tone(1046, 0.07, 'sine', 0.12, 0);
    this._tone(1318, 0.13, 'sine', 0.13, 0.06);
  }

  chest() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this._tone(f, 0.16, 'triangle', 0.13, i * 0.06);
    });
  }

  order() {
    [587, 740, 880, 1175].forEach((f, i) => {
      this._tone(f, 0.18, 'sine', 0.14, i * 0.065);
    });
  }

  renovate() {
    [440, 554, 659, 880, 1109].forEach((f, i) => {
      this._tone(f, 0.2, 'triangle', 0.14, i * 0.07);
    });
  }

  bubble() {
    this._tone(680, 0.1, 'sine', 0.12, 0, 1180);
  }

  error() {
    this._tone(210, 0.12, 'sawtooth', 0.07, 0, 160);
  }
}

export const sound = new SoundEngine();
