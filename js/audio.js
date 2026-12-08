// Web Audio API によるプロシージャル鋳造サウンドエンジン（外部音声ファイル不要）
class FoundryAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.furnaceNode = null;
    this.furnaceGain = null;
    this.furnaceFilter = null;
    this.pourNode = null;
    this.pourGain = null;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  createNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = sr * 2;
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // ピンク〜ブラウン寄りノイズ
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    this.noiseBuffer = buf;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopLoops();
    }
  }

  // 金属インゴット投入時の硬質な金属音
  playIngotDrop(pitchMult = 1.0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [320, 580, 1140, 1780];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f * pitchMult, now);
      osc.frequency.exponentialRampToValueAtTime(f * pitchMult * 0.96, now + 0.35);
      const amp = 0.14 / (idx + 1);
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.25 + idx * 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  // 溶鉱炉の轟音ループを火力・温度に応じて連続変調
  updateFurnaceLoop(active, power01, tempC) {
    if (this.muted || !active) {
      if (this.furnaceGain && this.ctx) {
        this.furnaceGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
      }
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    if (!this.furnaceNode) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 160;
      filter.Q.value = 0.8;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.furnaceNode = src;
      this.furnaceFilter = filter;
      this.furnaceGain = gain;
    }

    const now = ctx.currentTime;
    const targetFreq = 110 + power01 * 280 + Math.min(tempC / 1800, 1) * 140;
    const targetGain = 0.02 + power01 * 0.14;
    this.furnaceFilter.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.furnaceGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  // 注湯時のトロトロとした溶湯音
  updatePourLoop(active, rate01) {
    if (this.muted || !active || rate01 <= 0.02) {
      if (this.pourGain && this.ctx) {
        this.pourGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    if (!this.pourNode) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 2.2;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.pourNode = src;
      this.pourFilter = filter;
      this.pourGain = gain;
    }

    const now = ctx.currentTime;
    this.pourFilter.frequency.setTargetAtTime(360 + rate01 * 560, now, 0.06);
    this.pourGain.gain.setTargetAtTime(0.03 + rate01 * 0.11, now, 0.06);
  }

  // 水冷クエンチの「ジュワァー！」という蒸気音
  playQuenchHiss() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1400, now);
    hp.frequency.exponentialRampToValueAtTime(600, now + 1.4);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 1.6);
  }

  // 脱型・完成時の澄んだメダル鐘音
  playMedalChime(metalId) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseMap = {
      mercury: 987.77,
      tin: 554.37,
      lead: 311.13,
      zinc: 523.25,
      aluminum: 659.25,
      silver: 783.99,
      gold: 587.33,
      copper: 493.88,
      manganese: 440.0,
      nickel: 698.46,
      cobalt: 622.25,
      iron: 392.0,
      titanium: 880.0,
      zirconium: 739.99,
      chromium: 830.61,
      vanadium: 587.33,
      molybdenum: 415.3,
      tantalum: 349.23,
      tungsten: 329.63,
    };
    const root = baseMap[metalId] || 622.25;
    const notes = [root, root * 1.25, root * 1.5, root * 2.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.11 / (1 + idx * 0.25), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + 1.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.2);
    });
  }

  // クリック・スイッチ操作音
  playSwitchClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.04);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  stopLoops() {
    if (this.furnaceGain && this.ctx) {
      this.furnaceGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
    if (this.pourGain && this.ctx) {
      this.pourGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
  }
}

export const audio = new FoundryAudio();
