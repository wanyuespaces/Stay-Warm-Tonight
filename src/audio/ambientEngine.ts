import type { BreathingPhase, SoundPreset } from '../data/tracks';

interface ActiveGraph {
  stop: () => void;
}

/**
 * Mesin suara ambient berbasis Web Audio API.
 * Semua suara dibuat secara real-time di peramban sehingga langsung berfungsi
 * tanpa ketergantungan tautan MP3 eksternal yang berisiko gagal dimuat.
 */
export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeGraph: ActiveGraph | null = null;
  private activePreset: SoundPreset | null = null;
  private volume = 0.45;
  private isPlaying = false;
  private breathingInterval: number | null = null;
  private onPhaseChange?: (phase: BreathingPhase) => void;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public setPhaseListener(listener?: (phase: BreathingPhase) => void): void {
    this.onPhaseChange = listener;
  }

  public setVolume(value: number): void {
    const clamped = Math.min(1, Math.max(0, value));
    this.volume = clamped;
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, clamped), now, 0.08);
    }
  }

  public async play(preset: SoundPreset, targetVolume?: number): Promise<void> {
    if (typeof targetVolume === 'number') {
      this.volume = Math.min(1, Math.max(0, targetVolume));
    }

    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.teardownActiveGraph(false);
    this.activePreset = preset;
    this.isPlaying = true;

    const output = this.masterGain!;
    const now = ctx.currentTime;
    output.gain.cancelScheduledValues(now);
    output.gain.setValueAtTime(Math.max(0.0001, output.gain.value), now);

    switch (preset) {
      case 'brown-noise':
        this.activeGraph = this.buildBrownNoise(ctx, output);
        break;
      case 'gentle-rain':
        this.activeGraph = this.buildGentleRain(ctx, output);
        break;
      case 'grounding-pad':
        this.activeGraph = this.buildGroundingPad(ctx, output);
        break;
      case 'breathing-478':
        this.activeGraph = this.buildBreathing478(ctx, output);
        break;
    }

    // Fade-in lembut agar tidak mengejutkan pengguna yang sedang sensitif
    output.gain.linearRampToValueAtTime(Math.max(0.001, this.volume), now + 0.9);
  }

  public fadeOutAndStop(fadeSeconds = 0.6): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) {
      this.teardownActiveGraph(true);
      this.isPlaying = false;
      this.activePreset = null;
      return;
    }

    const now = this.ctx.currentTime;
    this.isPlaying = false;
    this.clearBreathingTimer();
    this.onPhaseChange?.('');

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      now
    );
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeSeconds);

    const graphToStop = this.activeGraph;
    this.activeGraph = null;
    this.activePreset = null;

    window.setTimeout(() => {
      graphToStop?.stop();
    }, fadeSeconds * 1000 + 80);
  }

  public getCurrentPreset(): SoundPreset | null {
    return this.activePreset;
  }

  public applyTimerDuck(multiplier: number): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const clamped = Math.min(1, Math.max(0, multiplier));
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(
      Math.max(0.0001, this.volume * clamped),
      now,
      0.25
    );
  }

  public dispose(): void {
    this.clearBreathingTimer();
    this.teardownActiveGraph(true);
    this.isPlaying = false;
    this.activePreset = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }

  private clearBreathingTimer(): void {
    if (this.breathingInterval !== null) {
      window.clearInterval(this.breathingInterval);
      this.breathingInterval = null;
    }
  }

  private teardownActiveGraph(resetGain: boolean): void {
    this.clearBreathingTimer();
    this.onPhaseChange?.('');
    if (this.activeGraph) {
      try {
        this.activeGraph.stop();
      } catch {
        // Ignore already-stopped nodes
      }
      this.activeGraph = null;
    }
    if (resetGain && this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0001, now);
    }
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds = 6): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.2;
      }
      // Crossfade ujung buffer agar pengulangan halus tanpa bunyi klik
      const fadeSamples = Math.min(4096, Math.floor(length * 0.05));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
      }
    }
    return buffer;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 6): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
      const fadeSamples = Math.min(4096, Math.floor(length * 0.05));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
      }
    }
    return buffer;
  }

  private buildBrownNoise(ctx: AudioContext, dest: AudioNode): ActiveGraph {
    const src = ctx.createBufferSource();
    src.buffer = this.createBrownNoiseBuffer(ctx, 6);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.6;

    const localGain = ctx.createGain();
    localGain.gain.value = 0.65;

    src.connect(filter);
    filter.connect(localGain);
    localGain.connect(dest);
    src.start();

    return {
      stop: () => {
        src.stop();
        src.disconnect();
        filter.disconnect();
        localGain.disconnect();
      },
    };
  }

  private buildGentleRain(ctx: AudioContext, dest: AudioNode): ActiveGraph {
    const src = ctx.createBufferSource();
    src.buffer = this.createPinkNoiseBuffer(ctx, 6);
    src.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 170;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1280;
    lowpass.Q.value = 0.5;

    const localGain = ctx.createGain();
    localGain.gain.value = 0.52;

    // LFO lambat agar hujan terasa organik, tidak monoton
    const filterLfo = ctx.createOscillator();
    filterLfo.type = 'sine';
    filterLfo.frequency.value = 0.07;
    const filterLfoDepth = ctx.createGain();
    filterLfoDepth.gain.value = 260;

    const ampLfo = ctx.createOscillator();
    ampLfo.type = 'sine';
    ampLfo.frequency.value = 0.11;
    const ampLfoDepth = ctx.createGain();
    ampLfoDepth.gain.value = 0.08;

    filterLfo.connect(filterLfoDepth);
    filterLfoDepth.connect(lowpass.frequency);

    ampLfo.connect(ampLfoDepth);
    ampLfoDepth.connect(localGain.gain);

    src.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(localGain);
    localGain.connect(dest);

    src.start();
    filterLfo.start();
    ampLfo.start();

    return {
      stop: () => {
        src.stop();
        filterLfo.stop();
        ampLfo.stop();
        src.disconnect();
        filterLfo.disconnect();
        ampLfo.disconnect();
        highpass.disconnect();
        lowpass.disconnect();
        localGain.disconnect();
      },
    };
  }

  private buildGroundingPad(ctx: AudioContext, dest: AudioNode): ActiveGraph {
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 390;
    lowpass.Q.value = 0.7;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.18;

    // Akor hangat rendah (F2, C3, G3, A3) tanpa ketegangan
    const freqs = [110, 164.81, 220, 261.63];
    const oscs: OscillatorNode[] = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.42 : 0.22;
      osc.connect(g);
      g.connect(lowpass);
      osc.start();
      return osc;
    });

    // Gerakan lembut 14 detik seperti napas dalam ruangan tenang
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1 / 14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.07;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);
    lfo.start();

    // Lapisan udara halus (brown noise sangat pelan)
    const air = ctx.createBufferSource();
    air.buffer = this.createBrownNoiseBuffer(ctx, 5);
    air.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 260;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.14;

    air.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(dest);
    air.start();

    lowpass.connect(padGain);
    padGain.connect(dest);

    return {
      stop: () => {
        oscs.forEach((osc) => {
          osc.stop();
          osc.disconnect();
        });
        lfo.stop();
        lfo.disconnect();
        air.stop();
        air.disconnect();
        lowpass.disconnect();
        padGain.disconnect();
        airFilter.disconnect();
        airGain.disconnect();
      },
    };
  }

  private buildBreathing478(ctx: AudioContext, dest: AudioNode): ActiveGraph {
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.value = 320;
    toneFilter.Q.value = 0.8;

    const breathGain = ctx.createGain();
    breathGain.gain.value = 0.04;

    // Nada lembut untuk menuntun ritme napas 4-7-8
    const baseOsc = ctx.createOscillator();
    baseOsc.type = 'sine';
    baseOsc.frequency.value = 174; // Nada rendah hangat

    const fifthOsc = ctx.createOscillator();
    fifthOsc.type = 'sine';
    fifthOsc.frequency.value = 261.63;
    const fifthGain = ctx.createGain();
    fifthGain.gain.value = 0.35;

    baseOsc.connect(toneFilter);
    fifthOsc.connect(fifthGain);
    fifthGain.connect(toneFilter);
    toneFilter.connect(breathGain);
    breathGain.connect(dest);

    // Lapisan dasar brown noise yang sangat pelan
    const floor = ctx.createBufferSource();
    floor.buffer = this.createBrownNoiseBuffer(ctx, 5);
    floor.loop = true;
    const floorFilter = ctx.createBiquadFilter();
    floorFilter.type = 'lowpass';
    floorFilter.frequency.value = 250;
    const floorGain = ctx.createGain();
    floorGain.gain.value = 0.16;

    floor.connect(floorFilter);
    floorFilter.connect(floorGain);
    floorGain.connect(dest);

    baseOsc.start();
    fifthOsc.start();
    floor.start();

    const startTimeMs = performance.now();
    const cycleSec = 19; // 4 + 7 + 8

    const scheduleCycle = (offsetSec: number) => {
      const t = ctx.currentTime + offsetSec;
      breathGain.gain.cancelScheduledValues(t);
      breathGain.gain.setValueAtTime(0.04, t);
      // 4 detik tarik napas
      breathGain.gain.linearRampToValueAtTime(0.24, t + 4);
      // 7 detik tahan lembut
      breathGain.gain.setValueAtTime(0.24, t + 11);
      // 8 detik hembuskan perlahan
      breathGain.gain.linearRampToValueAtTime(0.04, t + 19);

      toneFilter.frequency.cancelScheduledValues(t);
      toneFilter.frequency.setValueAtTime(240, t);
      toneFilter.frequency.linearRampToValueAtTime(520, t + 4);
      toneFilter.frequency.setValueAtTime(520, t + 11);
      toneFilter.frequency.linearRampToValueAtTime(240, t + 19);

      baseOsc.frequency.cancelScheduledValues(t);
      baseOsc.frequency.setValueAtTime(164.81, t);
      baseOsc.frequency.linearRampToValueAtTime(196, t + 4);
      baseOsc.frequency.setValueAtTime(196, t + 11);
      baseOsc.frequency.linearRampToValueAtTime(164.81, t + 19);
    };

    scheduleCycle(0);
    let lastPhase: BreathingPhase = 'Tarik napas perlahan (4 detik)';
    let lastCycleIndex = 0;
    this.onPhaseChange?.(lastPhase);

    this.breathingInterval = window.setInterval(() => {
      const elapsedSec = (performance.now() - startTimeMs) / 1000;
      const cycleIndex = Math.floor(elapsedSec / cycleSec);
      const pos = elapsedSec % cycleSec;

      if (cycleIndex > lastCycleIndex) {
        lastCycleIndex = cycleIndex;
        scheduleCycle(0);
      }

      let phase: BreathingPhase = 'Tarik napas perlahan (4 detik)';
      if (pos >= 4 && pos < 11) {
        phase = 'Tahan dengan lembut (7 detik)';
      } else if (pos >= 11) {
        phase = 'Hembuskan perlahan (8 detik)';
      }

      if (phase !== lastPhase) {
        lastPhase = phase;
        this.onPhaseChange?.(phase);
      }
    }, 250);

    return {
      stop: () => {
        baseOsc.stop();
        fifthOsc.stop();
        floor.stop();
        baseOsc.disconnect();
        fifthOsc.disconnect();
        floor.disconnect();
        fifthGain.disconnect();
        toneFilter.disconnect();
        breathGain.disconnect();
        floorFilter.disconnect();
        floorGain.disconnect();
      },
    };
  }
}

export const ambientEngine = new AmbientAudioEngine();
