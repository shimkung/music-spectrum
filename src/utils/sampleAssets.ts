/**
 * Sample Assets for the ASCII Visualizer
 * Includes a base64 vector-style cyberpunk girl portrait and an built-in Synth Generator
 */

// A beautiful SVG-based geometric cyberpunk retro grid portrait, base64 encoded
export const SAMPLE_IMAGE_BASE64 = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="neonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="%23ff007f" />
      <stop offset="50%" stop-color="%237b2cbf" />
      <stop offset="100%" stop-color="%2300ffff" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="%23ff007f" stop-opacity="0.3" />
      <stop offset="100%" stop-color="%23000000" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="800" height="800" fill="%2305050a" />
  <circle cx="400" cy="400" r="350" fill="url(%23glow)" />
  
  <!-- Cyberpunk City Grid / Perspective -->
  <g stroke="url(%23neonGrad)" stroke-width="1" opacity="0.3">
    <path d="M 0,600 L 800,600 M 0,630 L 800,630 M 0,670 L 800,670 M 0,720 L 800,720 M 0,780 L 800,780" />
    <path d="M 400,550 L 0,800 M 400,550 L 100,800 M 400,550 L 250,800 M 400,550 L 400,800 M 400,550 L 550,800 M 400,550 L 700,800 M 400,550 L 800,800" />
  </g>

  <!-- Big Glowing Neon Sun -->
  <circle cx="400" cy="350" r="180" fill="none" stroke="url(%23neonGrad)" stroke-width="4" opacity="0.8" />
  <circle cx="400" cy="350" r="150" fill="url(%23neonGrad)" opacity="0.15" />
  <path d="M 220,380 H 580 M 220,410 H 580 M 230,440 H 570 M 250,470 H 550 M 280,500 H 520" stroke="%2305050a" stroke-width="8" />

  <!-- Geometric Abstract Silhouette -->
  <g fill="none" stroke="url(%23neonGrad)" stroke-width="2">
    <!-- Helmet / Face frame -->
    <polygon points="400,160 520,250 490,450 310,450 280,250" stroke-width="3" />
    <!-- Visor -->
    <polygon points="320,270 480,270 460,340 340,340" fill="url(%23neonGrad)" opacity="0.3" />
    <!-- Inner details -->
    <line x1="400" y1="160" x2="400" y2="270" />
    <line x1="310" y1="450" x2="250" y2="520" />
    <line x1="490" y1="450" x2="550" y2="520" />
    <polygon points="330,470 470,470 490,560 310,560" />
    <polygon points="350,560 450,560 470,680 330,680" />
    
    <!-- Soundwaves Graphic Representation -->
    <path d="M 150,350 Q 200,280 250,350 T 350,350" opacity="0.5" />
    <path d="M 450,350 Q 550,420 600,350 T 700,350" opacity="0.5" />
    <path d="M 100,380 Q 200,450 300,380 T 380,380" opacity="0.3" stroke-width="1" />
    <path d="M 420,380 Q 500,300 600,380 T 700,380" opacity="0.3" stroke-width="1" />
  </g>

  <!-- Title Graphic -->
  <text x="400" y="750" fill="%2300ffff" font-family="'Orbitron', monospace" font-size="28" font-weight="bold" text-anchor="middle" letter-spacing="10" opacity="0.9">
    ASCII SPECTRA
  </text>
</svg>`;

/**
 * Built-in Synthwave/Ambient generator to synthesize audio in real-time
 * without requiring loading heavy mp3 files.
 * Creates an electronic drone, kick beat, and spacey arpeggios.
 */
export class AmbientSynthGenerator {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  
  private isPlaying = false;
  private schedulerInterval: number | null = null;
  
  private tempo = 110; // BPM
  private currentBeat = 0;
  private nextNoteTime = 0.0;
  private scheduleAheadTime = 0.1; // How far ahead to schedule audio (sec)
  
  // Minor pentatonic scale frequencies (C3 to C5)
  // C3, Eb3, F3, G3, Bb3, C4, Eb4, F4, G4, Bb4, C5
  private scale = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
  private arpeggioPattern = [0, 3, 5, 7, 8, 7, 5, 3];
  
  constructor(analyserNode: AnalyserNode, audioCtx: AudioContext) {
    this.analyser = analyserNode;
    this.ctx = audioCtx;
  }

  public start() {
    if (this.isPlaying) return;
    if (!this.ctx || !this.analyser) return;

    this.isPlaying = true;
    this.currentBeat = 0;
    this.nextNoteTime = this.ctx.currentTime;
    
    // Create master gain for synth
    this.masterVolume = this.ctx.createGain();
    this.masterVolume.gain.setValueAtTime(0.4, this.ctx.currentTime);
    
    // Connect Master -> Analyser
    this.masterVolume.connect(this.analyser);
    
    // Ambient drone
    this.playDrone();

    // Start scheduling loop
    this.schedulerInterval = window.setInterval(() => {
      this.scheduler();
    }, 25);
  }

  public stop() {
    this.isPlaying = false;
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }
    
    if (this.masterVolume) {
      try {
        this.masterVolume.disconnect();
      } catch (e) {}
      this.masterVolume = null;
    }
  }

  private scheduler() {
    if (!this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleBeat(this.currentBeat, this.nextNoteTime);
      this.advanceBeat();
    }
  }

  private advanceBeat() {
    const secondsPerBeat = 60.0 / this.tempo;
    this.nextNoteTime += 0.25 * secondsPerBeat; // 16th notes
    this.currentBeat = (this.currentBeat + 1) % 16;
  }

  private playDrone() {
    if (!this.ctx || !this.masterVolume || !this.isPlaying) return;

    // A low warm bass pad
    const createPadOsc = (freq: number, type: OscillatorType, detune: number) => {
      if (!this.ctx || !this.masterVolume) return null;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.detune.setValueAtTime(detune, this.ctx.currentTime);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);
      
      osc.start();
      return { osc, gain };
    };

    // Play C2 and G2 drone
    const drone1 = createPadOsc(65.41, 'sawtooth', -5);
    const drone2 = createPadOsc(65.41, 'sawtooth', 5);
    const drone3 = createPadOsc(98.00, 'triangle', 0);

    const checkInterval = setInterval(() => {
      if (!this.isPlaying) {
        clearInterval(checkInterval);
        [drone1, drone2, drone3].forEach(d => {
          if (d) {
            try {
              d.osc.stop();
              d.osc.disconnect();
              d.gain.disconnect();
            } catch (e) {}
          }
        });
      }
    }, 200);
  }

  private scheduleBeat(beat: number, time: number) {
    if (!this.ctx || !this.masterVolume) return;

    // 1. Kick Drum on beats 0, 4, 8, 12 (4/4 kick)
    if (beat % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.masterVolume);
      
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.3);
      
      gain.gain.setValueAtTime(1.0, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
      
      osc.start(time);
      osc.stop(time + 0.35);
    }

    // 2. Snare / Hi-Hat Noise on beat 4, 12, or hats on offbeats
    if (beat % 8 === 4) {
      // Noise Snare
      const bufferSize = this.ctx.sampleRate * 0.2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);
      
      noise.start(time);
      noise.stop(time + 0.2);
    }

    // 3. Cyber Synth Melodic Arpeggio (every 16th note, occasionally rests)
    if (beat % 2 === 0 && Math.random() > 0.15) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const delay = this.ctx.createDelay();
      const delayGain = this.ctx.createGain();
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);
      
      // Setup delay feedback
      gain.connect(delay);
      delay.delayTime.value = 0.15; // 150ms delay
      delayGain.gain.value = 0.4;   // echo feedback
      delay.connect(delayGain);
      delayGain.connect(this.masterVolume); // send echo back to master
      delayGain.connect(delay);             // feedback loop

      osc.type = 'triangle';
      
      // Determine note from pentatonic pattern
      const scaleIndex = this.arpeggioPattern[Math.floor(beat / 2) % this.arpeggioPattern.length];
      const freq = this.scale[scaleIndex];
      
      osc.frequency.setValueAtTime(freq, time);
      
      filter.type = 'peaking';
      filter.frequency.setValueAtTime(600 + Math.sin(time) * 400, time);
      
      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
      
      osc.start(time);
      osc.stop(time + 0.25);
      
      // Clean up delay nodes after play
      setTimeout(() => {
        try {
          delay.disconnect();
          delayGain.disconnect();
        } catch (e) {}
      }, 1000);
    }
  }
}
