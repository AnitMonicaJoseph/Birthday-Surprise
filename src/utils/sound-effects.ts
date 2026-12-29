import { Platform, Vibration } from 'react-native';

// Web Audio Context singleton for instant, zero-latency synthesis on Web
let webAudioCtx: any = null;

function getWebAudioContext(): any {
  if (Platform.OS !== 'web') return null;
  if (typeof window === 'undefined') return null;

  const AudioContextClass =
    (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!webAudioCtx) {
    webAudioCtx = new AudioContextClass();
  }
  if (webAudioCtx.state === 'suspended') {
    webAudioCtx.resume().catch(() => {});
  }
  return webAudioCtx;
}

// ============================================================
// 1. WAV BASE64 GENERATOR (For Native Fallback & Standalone)
// ============================================================
function generateWavBase64(
  sampleRate: number,
  samples: Float32Array
): string {
  const numChannels = 1;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // Helper to write ASCII string to buffer
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF Chunk
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');

  // fmt Subchunk
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data Subchunk
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  // Write 16-bit PCM samples
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    // Clamp sample between -1 and 1
    const s = Math.max(-1, Math.min(1, samples[i]));
    const int16 = s < 0 ? s * 0x8000 : s * 0x7fff;
    view.setInt16(offset, int16, true);
    offset += 2;
  }

  // Convert buffer to base64 using self-contained encoder (works cross-platform in Hermes, Web, iOS, Android)
  const bytes = new Uint8Array(buffer);
  const b64Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let base64 = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < len ? bytes[i + 1] : 0;
    const b2 = i + 2 < len ? bytes[i + 2] : 0;

    base64 += b64Chars.charAt(b0 >> 2);
    base64 += b64Chars.charAt(((b0 & 3) << 4) | (b1 >> 4));
    base64 += i + 1 < len ? b64Chars.charAt(((b1 & 15) << 2) | (b2 >> 6)) : '=';
    base64 += i + 2 < len ? b64Chars.charAt(b2 & 63) : '=';
  }

  return 'data:audio/wav;base64,' + base64;
}

// Pre-synthesized realistic Balloon Pop (Fast downward sweep + latex snap noise)
function buildBalloonPopWavUri(): string {
  const sampleRate = 22050;
  const duration = 0.11;
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    // Frequency sweeps from 620Hz down to 50Hz rapidly
    const freq = 620 * Math.exp(-t * 32);
    phase += (2 * Math.PI * freq) / sampleRate;

    // Tonal body of the pop
    const tone = Math.sin(phase);
    // Initial burst noise (latex tearing snap in first 25ms)
    const noise = (Math.random() * 2 - 1) * Math.max(0, 1 - t / 0.025);
    // Fast percussive decay envelope
    const envelope = Math.exp(-t * 34);

    samples[i] = (tone * 0.75 + noise * 0.85) * envelope;
  }

  return generateWavBase64(sampleRate, samples);
}

// Pre-synthesized Celebratory Success Chime (Musical 4-note ascending sparkle arpeggio)
function buildSuccessChimeWavUri(): string {
  const sampleRate = 22050;
  const duration = 0.75;
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  // 4 notes: C5 (523Hz), E5 (659Hz), G5 (784Hz), C6 (1046Hz)
  const notes = [
    { start: 0.0, freq: 523.25 },
    { start: 0.12, freq: 659.25 },
    { start: 0.24, freq: 783.99 },
    { start: 0.36, freq: 1046.5 },
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let sampleVal = 0;

    for (const note of notes) {
      if (t >= note.start) {
        const noteT = t - note.start;
        // Bell decay envelope
        const env = Math.exp(-noteT * 7.5);
        // Fundamental + shimmering octave harmonic
        const fundamental = Math.sin(2 * Math.PI * note.freq * noteT);
        const harmonic = 0.3 * Math.sin(2 * Math.PI * note.freq * 2 * noteT);
        sampleVal += (fundamental + harmonic) * env * 0.45;
      }
    }

    samples[i] = sampleVal;
  }

  return generateWavBase64(sampleRate, samples);
}

// Pre-synthesized Touch Tap (Soft 880Hz tactile bubble tap)
function buildTouchTapWavUri(): string {
  const sampleRate = 22050;
  const duration = 0.035;
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const freq = 880 * Math.exp(-t * 25);
    const tone = Math.sin(2 * Math.PI * freq * t);
    const envelope = Math.exp(-t * 85);
    samples[i] = tone * envelope * 0.7;
  }

  return generateWavBase64(sampleRate, samples);
}

// Lazy-cached Data URIs
let cachedPopUri = '';
let cachedSuccessUri = '';
let cachedTouchUri = '';

function getPopUri(): string {
  if (!cachedPopUri) cachedPopUri = buildBalloonPopWavUri();
  return cachedPopUri;
}

function getSuccessUri(): string {
  if (!cachedSuccessUri) cachedSuccessUri = buildSuccessChimeWavUri();
  return cachedSuccessUri;
}

function getTouchUri(): string {
  if (!cachedTouchUri) cachedTouchUri = buildTouchTapWavUri();
  return cachedTouchUri;
}

// Cached native players keyed by data URI so sound effects do not leak native player instances
const cachedNativePlayers = new Map<string, any>();

// Audio player helper for native / web
function playUriOnWebOrNative(dataUri: string) {
  if (Platform.OS === 'web' && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(dataUri);
      audio.volume = 0.9;
      audio.play().catch(() => {});
      return;
    } catch {
      // Ignore
    }
  }

  // On Native: dynamically import expo-audio to prevent web packaging issues
  if (Platform.OS !== 'web') {
    try {
      const existingPlayer = cachedNativePlayers.get(dataUri);
      if (existingPlayer) {
        void existingPlayer
          .seekTo(0)
          .catch(() => {})
          .finally(() => {
            existingPlayer.play();
          });
        return;
      }

      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { createAudioPlayer } = require('expo-audio');
      if (createAudioPlayer) {
        const player = createAudioPlayer({ uri: dataUri });
        cachedNativePlayers.set(dataUri, player);
        player.play();
      }
    } catch {
      // Safe fallback
    }
  }
}

// ============================================================
// PUBLIC SOUND EFFECT FUNCTIONS
// ============================================================

/**
 * 1. REALISTIC BALLOON POPPING SOUND (Bursts when each balloon is popped)
 */
export function playBalloonPopSound() {
  // Tactile haptic feedback
  if (Platform.OS !== 'web') {
    try {
      Vibration.vibrate(22);
    } catch {
      // Ignore
    }
  }

  // Fast Web Audio synthesizer for true 0ms latency in web browsers
  const ctx = getWebAudioContext();
  if (ctx) {
    try {
      const now = ctx.currentTime;
      // 1. Tonal low boom oscillator
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.1);

      gain.gain.setValueAtTime(0.85, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);

      // 2. White noise snap for the latex burst
      const bufferSize = Math.floor(ctx.sampleRate * 0.03);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.7, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      whiteNoise.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      whiteNoise.start(now);
      return;
    } catch {
      // Fallback below
    }
  }

  // Native / Audio fallback
  playUriOnWebOrNative(getPopUri());
}

/**
 * 2. SUCCESS CELEBRATION CHIME (Ascending magical arpeggio when all balloons popped or game won)
 */
export function playSuccessChimeSound() {
  // Triumphant double haptic pulse
  if (Platform.OS !== 'web') {
    try {
      Vibration.vibrate([0, 35, 30, 45, 30, 60]);
    } catch {
      // Ignore
    }
  }

  const ctx = getWebAudioContext();
  if (ctx) {
    try {
      const now = ctx.currentTime;
      const notes = [
        { start: 0.0, freq: 523.25 }, // C5
        { start: 0.12, freq: 659.25 }, // E5
        { start: 0.24, freq: 783.99 }, // G5
        { start: 0.36, freq: 1046.5 }, // C6
      ];

      for (const note of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(note.freq, now + note.start);

        gain.gain.setValueAtTime(0, now + note.start);
        gain.gain.linearRampToValueAtTime(0.4, now + note.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + note.start);
        osc.stop(now + note.start + 0.36);
      }
      return;
    } catch {
      // Fallback below
    }
  }

  // Native / Audio fallback
  playUriOnWebOrNative(getSuccessUri());
}

/**
 * 3. TACTILE TOUCH TAP SOUND (Distinct subtle bubble tap on touching elements)
 */
export function playTouchTapSound() {
  if (Platform.OS !== 'web') {
    try {
      Vibration.vibrate(8);
    } catch {
      // Ignore
    }
  }

  const ctx = getWebAudioContext();
  if (ctx) {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.03);
      return;
    } catch {
      // Fallback below
    }
  }

  // Native / Audio fallback
  playUriOnWebOrNative(getTouchUri());
}
