// Clean-room Web Audio synthesizer for Construction Swarm (E-major pentatonic)
const PENTATONIC_HZ = [329.63, 369.99, 415.3, 493.88, 554.37, 659.25, 830.61];

export class SwarmAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private lastTickAt = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndToggle(): boolean {
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return false;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.16, now, 0.04);
    }

    if (!this.muted) {
      this.playNote(PENTATONIC_HZ[2], 0.18, 'triangle');
    }
    return !this.muted;
  }

  public playTick(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < 65) return;
    this.lastTickAt = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1100 + Math.random() * 450, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playBoxComplete(index: number): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const freq = PENTATONIC_HZ[index % PENTATONIC_HZ.length];
    this.playNote(freq, 0.22, 'triangle');
  }

  public playFinale(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const chord = [164.81, 246.94, 329.63, 415.3, 493.88, 659.25, 739.99];
    chord.forEach((freq, idx) => {
      window.setTimeout(() => {
        if (!this.muted) {
          this.playNote(freq, 0.55, 'triangle');
        }
      }, idx * 55);
    });
  }

  private playNote(freq: number, duration: number, type: OscillatorType): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
