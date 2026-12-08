class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playTone(freq: number, duration = 0.08, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSecretUnlock() {
    this.playTone(523.25, 0.1, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.1, 0.08);
    this.playTone(783.99, 0.14, 'triangle', 0.11, 0.16);
    this.playTone(1046.5, 0.24, 'triangle', 0.12, 0.25);
  }

  public playEat() {
    this.playTone(620, 0.07, 'sine', 0.09, 0);
    this.playTone(880, 0.09, 'sine', 0.08, 0.05);
  }

  public playStep() {
    this.playTone(340, 0.04, 'sine', 0.04, 0);
  }

  public playMerge() {
    this.playTone(440, 0.07, 'triangle', 0.08, 0);
    this.playTone(660, 0.09, 'triangle', 0.08, 0.04);
  }

  public playCrash() {
    this.playTone(180, 0.18, 'sawtooth', 0.09, 0);
    this.playTone(120, 0.26, 'sawtooth', 0.08, 0.1);
  }

  public playWin() {
    this.playTone(523.25, 0.12, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.1, 0.1);
    this.playTone(783.99, 0.12, 'triangle', 0.1, 0.2);
    this.playTone(1046.5, 0.28, 'triangle', 0.12, 0.3);
  }
}

export const soundEngine = new SoundEngine();
