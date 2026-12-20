import type { MouthViseme } from '../types/showcase';

export interface VisemeFrame {
  atMs: number;
  viseme: MouthViseme;
  mouthLevel: number;
}

const CHAR_TO_VISEME = (ch: string): { viseme: MouthViseme; level: number } => {
  const c = ch.toLowerCase();
  if ('aąä'.includes(c)) return { viseme: 'a', level: 0.92 };
  if ('eęi y'.includes(c)) return { viseme: 'e', level: 0.72 };
  if ('oóö'.includes(c)) return { viseme: 'o', level: 0.85 };
  if ('uüw'.includes(c)) return { viseme: 'u', level: 0.68 };
  if ('fvp'.includes(c)) return { viseme: 'f', level: 0.42 };
  if ('szścźżtdnrlkmgjbch'.includes(c)) return { viseme: 's', level: 0.52 };
  return { viseme: 'closed', level: 0 };
};

/**
 * Deterministic text-to-viseme timeline used when a scenario MP3 voice file
 * is not uploaded yet, ensuring smooth lip-sync & Horizon Line energy with 0 API cost.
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

    // Collapse identical back-to-back consonants slightly while keeping syllable rhythm alive
    if (mapped.viseme !== lastViseme || i % 2 === 0) {
      frames.push({ atMs, viseme: mapped.viseme, mouthLevel: mapped.level });
      lastViseme = mapped.viseme;
    }
  }

  frames.push({ atMs: Math.round(safeDuration), viseme: 'closed', mouthLevel: 0 });
  return frames;
}

/** Synthesizes the crisp walkie-talkie "ti-dit!" / "dit-du!" earcon locally via Web Audio. */
export function playWalkieEarcon(kind: 'start' | 'end' | 'silent_close', muted: boolean): void {
  if (muted || typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, dur: number, peak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.linearRampToValueAtTime(peak, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    };

    if (kind === 'start') {
      playTone(690, 0, 0.075, 0.11);
      playTone(980, 0.085, 0.095, 0.12);
    } else if (kind === 'end') {
      playTone(760, 0, 0.07, 0.09);
      playTone(540, 0.08, 0.1, 0.09);
    } else {
      playTone(460, 0, 0.09, 0.06);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 450);
  } catch {
    // Ignore autoplay restrictions cleanly
  }
}

/**
 * Checks whether an audio URL actually exists before playing it so missing optional
 * scenario MP3 slots never throw noisy console errors.
 */
export async function checkOptionalAudioExists(url: string): Promise<boolean> {
  if (typeof fetch !== 'function') return false;
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const ctype = res.headers.get('content-type') || '';
    // On Vercel SPA rewrites, a missing file returns 200 text/html!
    return !ctype.includes('text/html');
  } catch {
    return false;
  }
}

/** Real-time AnalyserNode mouth driver for user-uploaded MP3/WAV voice samples or APK WAVs. */
export function startAudioElementLipSync(
  audioEl: HTMLAudioElement,
  onFrame: (viseme: MouthViseme, level: number) => void
): () => void {
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return () => undefined;

  let ctx: AudioContext | null = null;
  let rafId: number | null = null;
  let stopped = false;

  try {
    ctx = new AudioCtx();
    const source = ctx.createMediaElementSource(audioEl);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    analyser.connect(ctx.destination);
    const buf = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      if (stopped) return;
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
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
  } catch {
    return () => undefined;
  }

  return () => {
    stopped = true;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (ctx) void ctx.close().catch(() => undefined);
    onFrame('closed', 0);
  };
}
