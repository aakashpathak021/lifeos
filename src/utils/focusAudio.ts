export type AmbientSoundMode = 'off' | 'brown' | 'pulse';

class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private sourceNode: AudioNode | null = null;
  private gainNode: GainNode | null = null;
  private pulseOsc: OscillatorNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    if (!this.ctx) {
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  startAmbient(mode: AmbientSoundMode, volume: number): void {
    this.stopAmbient();
    if (mode === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const gain = ctx.createGain();
    gain.gain.value = Math.min(0.35, Math.max(0.01, volume * 0.25));
    gain.connect(ctx.destination);
    this.gainNode = gain;

    if (mode === 'brown') {
      // Synthesize smooth brown-noise buffer (2 seconds looped)
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.2;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      noise.connect(filter);
      filter.connect(gain);
      noise.start();
      this.sourceNode = noise;
    } else if (mode === 'pulse') {
      // Soft harmonic drone (174 Hz + subtle lowpass)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 174;
      gain.gain.value = Math.min(0.14, Math.max(0.01, volume * 0.1));
      osc.connect(gain);
      osc.start();
      this.pulseOsc = osc;
    }
  }

  setVolume(mode: AmbientSoundMode, volume: number): void {
    if (!this.gainNode) return;
    this.gainNode.gain.value =
      mode === 'pulse'
        ? Math.min(0.14, Math.max(0.01, volume * 0.1))
        : Math.min(0.35, Math.max(0.01, volume * 0.25));
  }

  stopAmbient(): void {
    if (this.sourceNode && 'stop' in this.sourceNode) {
      try {
        (this.sourceNode as AudioBufferSourceNode).stop();
      } catch {
        // Ignore already stopped
      }
    }
    if (this.pulseOsc) {
      try {
        this.pulseOsc.stop();
      } catch {
        // Ignore already stopped
      }
    }
    this.sourceNode = null;
    this.pulseOsc = null;
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
  }

  playChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }
}

export const focusAudio = new FocusAudioEngine();
