import { memo, type CSSProperties } from 'react';
import type { SimMood } from '../../types/showcase';

interface PhoneHorizonLineProps {
  mood: SimMood;
  mouthLevel: number;
  isSpeaking: boolean;
  hidden?: boolean;
}

/** Dynamic 2-4px Industrial Amber Horizon Line expanding from center (`scaleX`) in sync with voice. */
export const PhoneHorizonLine = memo(function PhoneHorizonLine({
  mood,
  mouthLevel,
  isSpeaking,
  hidden = false,
}: PhoneHorizonLineProps) {
  const mode: 'idle' | 'listening' | 'thinking' | 'speaking' =
    isSpeaking || mouthLevel > 0.08
      ? 'speaking'
      : mood === 'listening'
        ? 'listening'
        : mood === 'thinking' || mood === 'writing' || mood === 'question'
          ? 'thinking'
          : 'idle';

  const intensity = Math.max(0, Math.min(1, mouthLevel));
  const scaleX = Number((0.14 + intensity * 0.86).toFixed(3));
  const speakingStyle: CSSProperties = {
    transform: `scaleX(${scaleX})`,
    transformOrigin: 'center',
    opacity: Number((0.68 + intensity * 0.32).toFixed(2)),
    boxShadow: `0 0 ${Math.round(8 + intensity * 16)}px rgba(255, 159, 28, ${(
      0.34 +
      intensity * 0.54
    ).toFixed(2)})`,
  };

  const baseClass =
    mode === 'listening'
      ? 'wp-horizon-listening'
      : mode === 'thinking'
        ? 'wp-horizon-thinking'
        : 'wp-horizon-idle';

  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-[4px] flex items-center justify-center transition-opacity duration-200 pointer-events-none ${
        hidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className={`w-full rounded-full ${mode === 'speaking' ? 'wp-horizon-idle' : baseClass}`} />
      {mode === 'speaking' && (
        <div
          className="absolute inset-x-0 h-[3.5px] rounded-full wp-horizon-speaking"
          style={speakingStyle}
        />
      )}
    </div>
  );
});
