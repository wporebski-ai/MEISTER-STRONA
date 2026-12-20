import type { MouthViseme } from '../types/showcase';

export interface VisemeFrame {
  atMs: number;
  viseme: MouthViseme;
  mouthLevel: number;
}

const CHAR_TO_VISEME = (ch: string): { viseme: MouthViseme; level: number } => {
  const c = ch.toLowerCase();
  if ('aąä'.includes(c)) return { viseme: 'a', level: 0.92 };
  if ('eęiy'.includes(c)) return { viseme: 'e', level: 0.72 };
  if ('oóö'.includes(c)) return { viseme: 'o', level: 0.85 };
  if ('uüw'.includes(c)) return { viseme: 'u', level: 0.68 };
  if ('fvp'.includes(c)) return { viseme: 'f', level: 0.42 };
  if ('szścźżtdnrlkmgjbch'.includes(c)) return { viseme: 's', level: 0.52 };
  return { viseme: 'closed', level: 0 };
};

/**
 * Deterministic text-to-viseme timeline used as fallback if browser blocks
 * audio or while offline without audio decode.
 */
export function buildVisemeTimelineFromText(text: string, durationMs: number): VisemeFrame[] {
  const clean = text.trim();
  const safeDuration = Math.max(900, durationMs);
  if (!clean) {
    return [{ atMs: 0, viseme: 'closed', mouthLevel: 0 }];
  }

  const chars = Array.from(clean);
  const stepMs = safeDuration / Math.max(chars.length, 1);
  const frames: VisemeFrame[] = [];
  let lastViseme: MouthViseme | null = null;

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const mapped =
      ch === ' ' || /[.,!?;:—–\-()"]/.test(ch)
        ? { viseme: 'closed' as MouthViseme, level: 0 }
        : CHAR_TO_VISEME(ch);
    const atMs = Math.round(i * stepMs);

    if (mapped.viseme !== lastViseme || i % 2 === 0) {
      frames.push({ atMs, viseme: mapped.viseme, mouthLevel: mapped.level });
      lastViseme = mapped.viseme;
    }
  }

  frames.push({ atMs: Math.round(safeDuration), viseme: 'closed', mouthLevel: 0 });
  return frames;
}

export interface PlayClipOptions {
  playbackRate: number;
  withLipSync: boolean;
  onFrame?: (viseme: MouthViseme, level: number) => void;
  onMidway?: () => void;
  midwayMs?: number;
}

export type ClipOutcome = 'ended' | 'stopped' | 'error';

/**
 * Mobile-safe persistent audio engine: maintains ONE HTMLAudioElement and ONE
 * Web Audio pipeline (source -> analyser -> gain -> destination).
 *
 * Calling `unlock()` synchronously inside a user click lets iOS Safari and
 * Android Chrome play all 12 WAV clips back-to-back without autoplay blocks,
 * while keeping live AnalyserNode lip-sync working even when muted via GainNode.
 */
export class PersistentShowcaseAudio {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private gain: GainNode | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> | null = null;
  private muted = false;
  private rafId: number | null = null;
  private activeCancel: (() => void) | null = null;

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.audio.crossOrigin = 'anonymous';
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx && !this.ctx) {
      try {
        const ctx = new AudioCtx();
        const source = ctx.createMediaElementSource(this.audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        const gain = ctx.createGain();
        gain.gain.value = this.muted ? 0 : 1;
        source.connect(analyser);
        analyser.connect(gain);
        gain.connect(ctx.destination);
        this.ctx = ctx;
        this.analyser = analyser;
        this.gain = gain;
        this.freqBuf = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      } catch {
        // Fallback: plain HTMLAudioElement playback still works without AnalyserNode
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    if (this.gain) {
      this.gain.gain.value = this.muted ? 0 : 1;
    } else if (this.audio) {
      this.audio.muted = this.muted;
    }
  }

  setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.gain) {
      this.gain.gain.value = nextMuted ? 0 : 1;
    } else if (this.audio) {
      this.audio.muted = nextMuted;
    }
  }

  setPlaybackRate(rate: number): void {
    if (this.audio) this.audio.playbackRate = rate;
  }

  pause(): void {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    if (this.audio && this.audio.paused && this.audio.src && !this.audio.ended) {
      void this.audio.play().catch(() => undefined);
    }
  }

  stop(): void {
    if (this.activeCancel) {
      const fn = this.activeCancel;
      this.activeCancel = null;
      fn();
    }
    this.stopLipSyncLoop();
    if (this.audio) {
      this.audio.pause();
      try {
        this.audio.currentTime = 0;
      } catch {
        // Ignore when audio has no loaded metadata yet
      }
    }
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.audio = null;
    this.analyser = null;
    this.gain = null;
    this.freqBuf = null;
  }

  playClip(url: string, options: PlayClipOptions): Promise<ClipOutcome> {
    this.stop();
    this.unlock();
    const audio = this.audio;
    if (!audio) return Promise.resolve('error');

    return new Promise<ClipOutcome>((resolve) => {
      let settled = false;
      let midwayFired = false;

      const cleanup = () => {
        audio.removeEventListener('ended', handleEnded);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        this.stopLipSyncLoop();
        if (options.withLipSync && options.onFrame) {
          options.onFrame('closed', 0);
        }
      };

      const finish = (outcome: ClipOutcome) => {
        if (settled) return;
        settled = true;
        this.activeCancel = null;
        cleanup();
        resolve(outcome);
      };

      const handleEnded = () => finish('ended');
      const handleError = () => finish('error');
      const handleTimeUpdate = () => {
        if (
          !midwayFired &&
          options.onMidway &&
          options.midwayMs &&
          audio.currentTime * 1000 >= options.midwayMs
        ) {
          midwayFired = true;
          options.onMidway();
        }
      };

      this.activeCancel = () => finish('stopped');

      audio.addEventListener('ended', handleEnded, { once: true });
      audio.addEventListener('error', handleError, { once: true });
      if (options.onMidway && options.midwayMs) {
        audio.addEventListener('timeupdate', handleTimeUpdate);
      }

      audio.src = url;
      audio.playbackRate = options.playbackRate;
      if (!this.gain) audio.muted = this.muted;

      if (options.withLipSync && options.onFrame) {
        this.startLipSyncLoop(audio, options.onFrame);
      }

      audio.play().catch(() => finish('error'));
    });
  }

  private startLipSyncLoop(
    audio: HTMLAudioElement,
    onFrame: (viseme: MouthViseme, level: number) => void
  ): void {
    this.stopLipSyncLoop();
    const analyser = this.analyser;
    const buf = this.freqBuf;

    const tick = () => {
      if (!audio.paused && !audio.ended && analyser && buf) {
        analyser.getByteFrequencyData(buf);
        let low = 0;
        let mid = 0;
        let high = 0;
        for (let i = 2; i < 16; i += 1) low += buf[i];
        for (let i = 16; i < 56; i += 1) mid += buf[i];
        for (let i = 56; i < 120; i += 1) high += buf[i];
        const lowAvg = low / (14 * 255);
        const midAvg = mid / (40 * 255);
        const highAvg = high / (64 * 255);
        const level = Math.min(1, (lowAvg * 0.5 + midAvg * 1.15 + highAvg * 0.65) * 2.1);

        let viseme: MouthViseme = 'closed';
        if (level > 0.1) {
          if (highAvg > midAvg * 0.85 && highAvg > 0.18) viseme = 's';
          else if (lowAvg > midAvg * 1.2) viseme = level > 0.55 ? 'o' : 'u';
          else if (level > 0.62) viseme = 'a';
          else if (level > 0.36) viseme = 'e';
          else viseme = 'f';
        }
        onFrame(viseme, level);
      } else if (audio.paused) {
        onFrame('closed', 0);
      }
      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopLipSyncLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
