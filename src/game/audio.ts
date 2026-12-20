// Procedural Web Audio API synthesizer for engine, tire screech, collisions, chimes, and ambient menu music.

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  private screechNoise: AudioBufferSourceNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private screechGain: GainNode | null = null;

  private reverseTimer = 0;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicPlaying = false;

  private soundEnabled = true;
  private musicEnabled = true;
  private sfxVolume = 0.75;
  private musicVolume = 0.35;
  private engineActive = false;

  public configure(soundEnabled: boolean, musicEnabled: boolean, sfxVolume: number, musicVolume: number) {
    this.soundEnabled = soundEnabled;
    this.musicEnabled = musicEnabled;
    this.sfxVolume = sfxVolume;
    this.musicVolume = musicVolume;

    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(soundEnabled ? sfxVolume : 0, this.ctx.currentTime, 0.04);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(musicEnabled ? musicVolume * 0.45 : 0, this.ctx.currentTime, 0.08);
    }
    if (!musicEnabled && this.musicPlaying) {
      this.stopMusic();
    }
  }

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.soundEnabled ? this.sfxVolume : 0;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.musicVolume * 0.45 : 0;
      this.musicGain.connect(this.masterGain);

      this.setupEngineNodes();
      this.setupScreechNodes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private setupEngineNodes() {
    if (!this.ctx || !this.sfxGain) return;
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 240;
    this.engineFilter.Q.value = 2.0;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.value = 54;

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.value = 108;

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.35;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(osc2Gain);
    osc2Gain.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.sfxGain);

    this.engineOsc1.start();
    this.engineOsc2.start();
  }

  private setupScreechNodes() {
    if (!this.ctx || !this.sfxGain) return;
    const bufferSize = this.ctx.sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.screechNoise = this.ctx.createBufferSource();
    this.screechNoise.buffer = buffer;
    this.screechNoise.loop = true;

    this.screechFilter = this.ctx.createBiquadFilter();
    this.screechFilter.type = 'bandpass';
    this.screechFilter.frequency.value = 1450;
    this.screechFilter.Q.value = 7;

    this.screechGain = this.ctx.createGain();
    this.screechGain.gain.value = 0;

    this.screechNoise.connect(this.screechFilter);
    this.screechFilter.connect(this.screechGain);
    this.screechGain.connect(this.sfxGain);
    this.screechNoise.start();
  }

  public updateEngine(
    active: boolean,
    rpmRatio: number,
    throttle: boolean,
    speedMs: number,
    handbrake: boolean,
    isReversing: boolean,
    dt: number
  ) {
    if (!this.ctx || !this.engineGain || !this.engineOsc1 || !this.engineOsc2 || !this.engineFilter) return;
    const now = this.ctx.currentTime;
    this.engineActive = active && this.soundEnabled;

    if (!this.engineActive) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      if (this.screechGain) this.screechGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    const absSpeed = Math.abs(speedMs);
    const clampedRpm = Math.max(0, Math.min(1.15, rpmRatio));
    const baseFreq = 46 + clampedRpm * 145;
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.505, now, 0.04);
    this.engineFilter.frequency.setTargetAtTime(180 + clampedRpm * 620 + (throttle ? 180 : 0), now, 0.05);
    const targetGain = 0.04 + (throttle ? 0.055 : 0.018) + Math.min(0.035, absSpeed * 0.0025);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);

    if (this.screechGain && this.screechFilter) {
      const screeching = handbrake && absSpeed > 2.2;
      this.screechGain.gain.setTargetAtTime(screeching ? Math.min(0.08, absSpeed * 0.01) : 0, now, 0.04);
      this.screechFilter.frequency.setTargetAtTime(1350 + Math.min(600, absSpeed * 35), now, 0.05);
    }

    // Subtle parking reverse chime
    if (isReversing && absSpeed > 0.35) {
      this.reverseTimer -= dt;
      if (this.reverseTimer <= 0) {
        this.reverseTimer = 0.65;
        this.playTone(980, 0.08, 0.028, 'sine');
      }
    } else {
      this.reverseTimer = 0.12;
    }
  }

  public playCollision(intensity = 0.7) {
    if (!this.ctx || !this.sfxGain || !this.soundEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    const clamped = Math.max(0.25, Math.min(1, intensity));
    osc.frequency.setValueAtTime(140 * clamped + 50, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.19);
    g.gain.setValueAtTime(0.32 * clamped, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.23);

    // Metallic crunch burst
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.14), this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ch.length * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nf = this.ctx.createBiquadFilter();
    nf.type = 'lowpass';
    nf.frequency.value = 900;
    const ng = this.ctx.createGain();
    ng.gain.value = 0.16 * clamped;
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(this.sfxGain);
    noise.start(now);
  }

  public playClick() {
    this.unlock();
    this.playTone(620, 0.045, 0.05, 'triangle');
  }

  public playShift() {
    this.playTone(220, 0.05, 0.04, 'sine');
    setTimeout(() => this.playTone(320, 0.045, 0.035, 'triangle'), 25);
  }

  public playParkTick() {
    this.playTone(540, 0.05, 0.035, 'sine');
  }

  public playVictory() {
    if (!this.soundEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.28, 0.1, 'triangle'), idx * 105);
    });
  }

  public playFail() {
    if (!this.soundEnabled) return;
    const notes = [330, 261.63, 196];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.25, 0.09, 'sawtooth'), idx * 130);
    });
  }

  private playTone(freq: number, duration: number, volume: number, type: OscillatorType) {
    if (!this.ctx || !this.sfxGain || !this.soundEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public startMusic() {
    if (!this.musicEnabled || this.musicPlaying) return;
    this.unlock();
    if (!this.ctx || !this.musicGain) return;
    this.musicPlaying = true;
    // Calm cinematic automotive lounge chord progression
    const chords = [
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [110.0, 130.81, 164.81, 196.0],  // Am7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [123.47, 146.83, 196.0, 246.94], // G/B
    ];
    const playStep = () => {
      if (!this.musicPlaying || !this.ctx || !this.musicGain || !this.musicEnabled) return;
      if (this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const chord = chords[this.musicStep % chords.length];
        chord.forEach((freq, i) => {
          const osc = this.ctx!.createOscillator();
          const f = this.ctx!.createBiquadFilter();
          const g = this.ctx!.createGain();
          osc.type = i === 0 ? 'triangle' : 'sine';
          osc.frequency.value = freq;
          f.type = 'lowpass';
          f.frequency.value = 620;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(i === 0 ? 0.09 : 0.045, now + 0.4);
          g.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
          osc.connect(f);
          f.connect(g);
          g.connect(this.musicGain!);
          osc.start(now);
          osc.stop(now + 2.4);
        });
        this.musicStep++;
      }
      this.musicTimer = window.setTimeout(playStep, 2200);
    };
    playStep();
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public dispose() {
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
