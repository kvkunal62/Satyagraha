class AudioService {
  private audioCtx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private isSirenPlaying: boolean = false;

  public startSiren(): boolean {
    if (this.isSirenPlaying) return true;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return false;

      this.audioCtx = new AudioCtxClass();

      // Main tone oscillator
      this.osc = this.audioCtx.createOscillator();
      this.osc.type = 'sawtooth';
      this.osc.frequency.setValueAtTime(800, this.audioCtx.currentTime);

      // LFO for pitch modulation (siren sweep)
      this.lfo = this.audioCtx.createOscillator();
      this.lfo.type = 'sine';
      this.lfo.frequency.setValueAtTime(2.5, this.audioCtx.currentTime); // 2.5 sweeps per sec

      const lfoGain = this.audioCtx.createGain();
      lfoGain.gain.setValueAtTime(350, this.audioCtx.currentTime); // Sweep depth +-350Hz (450Hz to 1150Hz)

      this.lfo.connect(lfoGain);
      lfoGain.connect(this.osc.frequency);

      // Volume control
      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.setValueAtTime(0.3, this.audioCtx.currentTime);

      this.osc.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);

      this.osc.start();
      this.lfo.start();
      this.isSirenPlaying = true;
      return true;
    } catch (err) {
      console.error('Failed to start audio siren:', err);
      return false;
    }
  }

  public stopSiren() {
    if (!this.isSirenPlaying) return;

    try {
      if (this.osc) {
        this.osc.stop();
        this.osc.disconnect();
        this.osc = null;
      }
      if (this.lfo) {
        this.lfo.stop();
        this.lfo.disconnect();
        this.lfo = null;
      }
      if (this.audioCtx) {
        this.audioCtx.close();
        this.audioCtx = null;
      }
    } catch (e) {
      console.error('Error stopping siren:', e);
    } finally {
      this.isSirenPlaying = false;
    }
  }

  public toggleSiren(): boolean {
    if (this.isSirenPlaying) {
      this.stopSiren();
      return false;
    } else {
      return this.startSiren();
    }
  }

  public isPlaying(): boolean {
    return this.isSirenPlaying;
  }
}

export const audioService = new AudioService();
