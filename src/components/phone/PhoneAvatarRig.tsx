import { memo, useEffect, useState, type CSSProperties } from 'react';
import type { MouthViseme, SimMood } from '../../types/showcase';

// Pixel-calibrated feathered masks from Meister's 1024x1022 front-facing cutout
const EYE_BLINK_MASK =
  'radial-gradient(ellipse 4.2% 2.3% at 44.1% 23.5%, #000 62%, transparent 100%), radial-gradient(ellipse 4.0% 2.3% at 53.9% 23.4%, #000 62%, transparent 100%)';

const LOWER_FACE_JAW_MASK =
  'radial-gradient(ellipse 10.2% 8.8% at 49.1% 36.8%, #000 66%, transparent 100%)';

const MOOD_BASE_SPRITE: Record<SimMood, string> = {
  idle: '/assets/meister/m-normalny.webp',
  listening: '/assets/meister/m-nasluchuje.webp',
  thinking: '/assets/meister/m-mysli.webp',
  writing: '/assets/meister/m-zapisuje.webp',
  reading: '/assets/meister/m-czyta.webp',
  speaking: '/assets/meister/m-normalny.webp',
  okSmile: '/assets/meister/m-ok-usmiech.webp',
  serious: '/assets/meister/m-uwaga.webp',
  question: '/assets/meister/m-mysli.webp',
};

const VISEME_TO_SPRITE: Record<Exclude<MouthViseme, 'closed'>, string> = {
  a: '/assets/meister/wymowa-a.webp',
  e: '/assets/meister/wymowa-e.webp',
  f: '/assets/meister/wymowa-f.webp',
  o: '/assets/meister/wymowa-o.webp',
  s: '/assets/meister/wymowa-s.webp',
  u: '/assets/meister/wymowa-u.webp',
};

const BASE_URLS = Array.from(new Set(Object.values(MOOD_BASE_SPRITE)));
const MOUTH_URLS = Object.values(VISEME_TO_SPRITE);

export interface PhoneAvatarRigProps {
  mood: SimMood;
  viseme: MouthViseme;
  mouthLevel: number;
  isSpeaking: boolean;
}

/**
 * 3-layer Meister avatar rig (base pose + jaw/beard 6-viseme lip-sync + natural eye blink)
 * matching the live Android app with zero cap/jacket flicker.
 */
export const PhoneAvatarRig = memo(function PhoneAvatarRig({
  mood,
  viseme,
  mouthLevel,
  isSpeaking,
}: PhoneAvatarRigProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  const canTalkMask =
    mood === 'idle' || mood === 'speaking' || mood === 'reading' || mood === 'serious';
  const activeBase = isSpeaking && canTalkMask && mood === 'speaking'
    ? '/assets/meister/m-normalny.webp'
    : MOOD_BASE_SPRITE[mood];

  const activeJawUrl =
    isSpeaking && canTalkMask && viseme !== 'closed' && mouthLevel > 0.08
      ? VISEME_TO_SPRITE[viseme]
      : null;

  const blinkEligible = mood !== 'listening' && mood !== 'thinking';
  useEffect(() => {
    if (!blinkEligible) {
      setIsBlinking(false);
      return;
    }
    let cancelled = false;
    let waitTimer: number | null = null;
    let closeTimer: number | null = null;

    const schedule = () => {
      waitTimer = window.setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);
        closeTimer = window.setTimeout(() => {
          if (cancelled) return;
          setIsBlinking(false);
          schedule();
        }, 145);
      }, 2800 + Math.random() * 2400);
    };

    schedule();
    return () => {
      cancelled = true;
      if (waitTimer) window.clearTimeout(waitTimer);
      if (closeTimer) window.clearTimeout(closeTimer);
    };
  }, [blinkEligible]);

  const motionClass =
    mood === 'listening'
      ? 'animate-sage-listen'
      : mood === 'thinking' || mood === 'writing' || mood === 'question'
        ? 'animate-sage-think'
        : mood === 'serious'
          ? 'animate-sage-shock'
          : 'animate-sage-float';

  const jawStyleBase: CSSProperties = {
    WebkitMaskImage: LOWER_FACE_JAW_MASK,
    maskImage: LOWER_FACE_JAW_MASK,
    backfaceVisibility: 'hidden',
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center">
      <div className={`${motionClass} w-[88%] h-[88%] flex items-end justify-center`}>
        <div
          className="relative w-full h-full flex items-end justify-center"
          style={{ containerType: 'size', transform: 'translate3d(0.9%, 0, 0)' }}
        >
          <div
            className="relative sage-warm-lighting drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
            style={{
              width: 'min(100cqw, calc(100cqh * 1024 / 1022))',
              height: 'min(100cqh, calc(100cqw * 1022 / 1024))',
              isolation: 'isolate',
              transform: 'translateZ(0)',
            }}
          >
            {BASE_URLS.map((url) => {
              const active = url === activeBase;
              return (
                <img
                  key={url}
                  src={url}
                  alt={active ? 'Meister — awatar terenowy' : ''}
                  aria-hidden={!active}
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none absolute inset-0 w-full h-full object-contain select-none"
                  style={{
                    opacity: active ? 1 : 0,
                    zIndex: active ? 3 : 1,
                    transition: 'opacity 140ms ease-out',
                  }}
                />
              );
            })}

            {MOUTH_URLS.map((url) => {
              const active = activeJawUrl === url;
              return (
                <img
                  key={url}
                  src={url}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none absolute inset-0 w-full h-full object-contain select-none"
                  style={{
                    ...jawStyleBase,
                    opacity: active ? 1 : 0,
                    zIndex: active ? 5 : 4,
                    transition: 'none',
                  }}
                />
              );
            })}

            <img
              src="/assets/meister/m-oczy-zamkniete.webp"
              alt=""
              aria-hidden="true"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 w-full h-full object-contain select-none"
              style={{
                opacity: isBlinking ? 1 : 0,
                zIndex: 6,
                transition: isBlinking ? 'opacity 55ms ease-out' : 'opacity 85ms ease-in',
                WebkitMaskImage: EYE_BLINK_MASK,
                maskImage: EYE_BLINK_MASK,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
});
