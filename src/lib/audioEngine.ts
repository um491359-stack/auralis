type AmbientType = 'pinkNoise' | 'rain' | 'campfire' | 'ocean' | 'whitenoise';

interface AudioEngine {
  context: AudioContext | null;
  masterGain: GainNode | null;
  ambientGain: GainNode | null;
  currentAmbient: AmbientType | null;
  ambientSources: Map<AmbientType, AudioBufferSourceNode | null>;
  ambientBuffers: Map<AmbientType, AudioBuffer>;
  chimeBuffer: AudioBuffer | null;
  isInitialized: boolean;

  init: () => Promise<void>;
  playChime: (type: 'start' | 'end' | 'break') => void;
  playAmbient: (type: AmbientType, volume?: number) => void;
  stopAmbient: (type?: AmbientType) => void;
  setAmbientVolume: (volume: number) => void;
  setMasterVolume: (volume: number) => void;
  suspend: () => void;
  resume: () => void;
  generateChimeBuffer: () => Promise<void>;
  generateAmbientBuffers: () => Promise<void>;
  generateWhiteNoise: (data: Float32Array) => void;
  generatePinkNoise: (data: Float32Array) => void;
  generateRain: (data: Float32Array, channel: number, sampleRate: number) => void;
  generateCampfire: (data: Float32Array, channel: number, sampleRate: number) => void;
  generateOcean: (data: Float32Array, channel: number, sampleRate: number) => void;
  applyFilter: (data: Float32Array, sampleRate: number, cutoff: number, type: 'lowpass' | 'highpass') => void;
}

const audioEngine: AudioEngine = {
  context: null,
  masterGain: null,
  ambientGain: null,
  currentAmbient: null,
  ambientSources: new Map(),
  ambientBuffers: new Map(),
  chimeBuffer: null,
  isInitialized: false,

  async init() {
    if (this.isInitialized) return;

    try {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.context.createGain();
      this.ambientGain = this.context.createGain();

      this.masterGain.connect(this.context.destination);
      this.ambientGain.connect(this.masterGain);

      this.masterGain.gain.value = 0.5;
      this.ambientGain.gain.value = 0.3;

      await this.generateChimeBuffer();
      await this.generateAmbientBuffers();

      this.isInitialized = true;
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
    }
  },

  async generateChimeBuffer() {
    if (!this.context) return;

    const sampleRate = this.context.sampleRate;
    const duration = 2.5;
    const length = sampleRate * duration;
    const buffer = this.context.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      const baseFreq = channel === 0 ? 523.25 : 659.25;
      const harmonics = [1, 2, 3, 4, 5, 6];

      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const envelope = Math.exp(-t * 3) * (1 - Math.exp(-t * 50));
        let sample = 0;

        for (const h of harmonics) {
          const freq = baseFreq * h;
          const amp = 1 / (h * h);
          sample += Math.sin(2 * Math.PI * freq * t) * amp;
        }

        sample *= envelope * 0.15;
        data[i] = sample;
      }
    }

    this.chimeBuffer = buffer;
  },

  async generateAmbientBuffers() {
    if (!this.context) return;

    const sampleRate = this.context.sampleRate;
    const duration = 30;
    const length = sampleRate * duration;

    const types: AmbientType[] = ['pinkNoise', 'rain', 'campfire', 'ocean', 'whitenoise'];

    for (const type of types) {
      const buffer = this.context.createBuffer(2, length, sampleRate);

      for (let channel = 0; channel < 2; channel++) {
        const data = buffer.getChannelData(channel);

        switch (type) {
          case 'whitenoise':
            this.generateWhiteNoise(data);
            break;
          case 'pinkNoise':
            this.generatePinkNoise(data);
            break;
          case 'rain':
            this.generateRain(data, channel, sampleRate);
            break;
          case 'campfire':
            this.generateCampfire(data, channel, sampleRate);
            break;
          case 'ocean':
            this.generateOcean(data, channel, sampleRate);
            break;
        }
      }

      this.ambientBuffers.set(type, buffer);
    }
  },

  generateWhiteNoise(data: Float32Array) {
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.1;
    }
  },

  generatePinkNoise(data: Float32Array) {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
  },
  generateRain(data: Float32Array, channel: number, sampleRate: number) {
    const dropsPerSecond = 80 + channel * 10;
    const dropInterval = sampleRate / dropsPerSecond;

    for (let i = 0; i < data.length; i++) {
      data[i] = 0;
    }

    for (let pos = 0; pos < data.length; pos += dropInterval + (Math.random() - 0.5) * dropInterval * 0.5) {
      const dropLength = Math.floor(sampleRate * (0.01 + Math.random() * 0.02));
      const intensity = 0.02 + Math.random() * 0.03;

      for (let j = 0; j < dropLength && pos + j < data.length; j++) {
        const envelope = Math.exp(-j / (dropLength * 0.3)) * Math.sin(j * 0.1) * 0.5 + 0.5;
        data[pos + j] = (data[pos + j] ?? 0) + (Math.random() * 2 - 1) * intensity * envelope;
      }
    }

    this.applyFilter(data, sampleRate, 2000, 'lowpass');
  },

  generateCampfire(data: Float32Array, channel: number, sampleRate: number) {
    const cracklesPerSecond = 3 + channel * 0.5;

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const base = (Math.sin(t * 0.5) * 0.5 + 0.5) * 0.01;
      data[i] = base + (Math.random() - 0.5) * 0.005;
    }

    for (let pos = 0; pos < data.length; pos += sampleRate / cracklesPerSecond + Math.random() * sampleRate) {
      if (Math.random() > 0.7) continue;
      const crackleLength = Math.floor(sampleRate * (0.05 + Math.random() * 0.15));
      const intensity = 0.05 + Math.random() * 0.1;

      for (let j = 0; j < crackleLength && pos + j < data.length; j++) {
        const envelope = Math.exp(-j / (crackleLength * 0.2));
        data[pos + j] = (data[pos + j] ?? 0) + (Math.random() * 2 - 1) * intensity * envelope;
      }
    }

    this.applyFilter(data, sampleRate, 800, 'lowpass');
  },

  generateOcean(data: Float32Array, channel: number, sampleRate: number) {
    const wavePeriod = sampleRate * (8 + channel * 2);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const wave = Math.sin(2 * Math.PI * t / (wavePeriod / sampleRate)) * 0.3;
      const detail = Math.sin(2 * Math.PI * t * 0.1) * 0.1;
      const noise = (Math.random() - 0.5) * 0.05;
      data[i] = (wave + detail + noise) * 0.08;
    }

    this.applyFilter(data, sampleRate, 500, 'lowpass');
  },

  applyFilter(data: Float32Array, sampleRate: number, cutoff: number, type: 'lowpass' | 'highpass') {
    const RC = 1 / (2 * Math.PI * cutoff);
    const dt = 1 / sampleRate;
    const alpha = dt / (RC + dt);
    let prev = 0;

    if (type === 'lowpass') {
      for (let i = 0; i < data.length; i++) {
        const current = data[i] ?? 0;
        prev = prev + alpha * (current - prev);
        data[i] = prev;
      }
    } else {
      for (let i = 0; i < data.length; i++) {
        const current = data[i] ?? 0;
        const highpass = current - prev;
        prev = current;
        data[i] = highpass;
      }
    }
  },

  playChime(type: 'start' | 'end' | 'break') {
    if (!this.context || !this.chimeBuffer || !this.masterGain) return;

    const source = this.context.createBufferSource();
    source.buffer = this.chimeBuffer;

    const gain = this.context.createGain();
    gain.gain.value = type === 'start' ? 0.3 : type === 'end' ? 0.4 : 0.25;

    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = type === 'start' ? 800 : type === 'end' ? 600 : 1000;
    filter.Q.value = 2;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    if (type === 'end') {
      source.playbackRate.value = 0.8;
    }

    source.start();
  },

  playAmbient(type: AmbientType, volume = 0.3) {
    if (!this.context || !this.ambientGain) return;

    this.stopAmbient(type);

    const buffer = this.ambientBuffers.get(type);
    if (!buffer) return;

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = this.context.createGain();
    gain.gain.value = volume;

    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 4000;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    source.start();

    this.ambientSources.set(type, source);
    this.currentAmbient = type;
  },

  stopAmbient(type?: AmbientType) {
    if (type) {
      const source = this.ambientSources.get(type);
      if (source) {
        try { source.stop(); } catch {}
        this.ambientSources.set(type, null);
        if (this.currentAmbient === type) this.currentAmbient = null;
      }
    } else {
      this.ambientSources.forEach((source) => {
        if (source) {
          try { source.stop(); } catch {}
        }
      });
      this.ambientSources.clear();
      this.currentAmbient = null;
    }
  },

  setAmbientVolume(volume: number) {
    if (this.ambientGain) {
      this.ambientGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  },

  setMasterVolume(volume: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  },

  suspend() {
    this.context?.suspend();
  },

  resume() {
    this.context?.resume();
  },
};

export default audioEngine;